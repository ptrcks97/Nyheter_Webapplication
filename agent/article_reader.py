from datetime import datetime
from pathlib import Path
import sqlite3
import time
from urllib.request import Request, urlopen

from .agent_config import AgentConfig
from .agent_models import DigestArticle
from .compliance import MainTextExtractor, is_fulltext_fetch_allowed, sanitize_article_text


def connect_database(config: AgentConfig) -> sqlite3.Connection:
    connection = sqlite3.connect(config.database_path)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def apply_digest_migrations(connection: sqlite3.Connection) -> None:
    migration_path = Path(__file__).resolve().parent / "migrations" / "001_digest_tables.sql"
    connection.executescript(migration_path.read_text(encoding="utf-8"))
    connection.commit()


def select_digest_articles(
    connection: sqlite3.Connection,
    digest_date: str,
    limit: int,
) -> list[DigestArticle]:
    rows = connection.execute(
        """
        WITH tag_scores AS (
          SELECT
            article_tags.tag_id,
            SUM(article_tags.weight * article_tag_feedback.value) AS score
          FROM article_tags
          JOIN article_tag_feedback
            ON article_tag_feedback.article_id = article_tags.article_id
            AND article_tag_feedback.tag_id = article_tags.tag_id
          GROUP BY article_tags.tag_id
        )
        SELECT
          article_references.id AS article_id,
          article_references.original_url AS url,
          article_references.processed_at AS processed_at,
          COALESCE(SUM(article_tags.weight * COALESCE(tag_scores.score, 0)), 0) AS score,
          MAX(CASE WHEN article_tag_feedback.value = -1 THEN 1 ELSE 0 END) AS has_dislike,
          GROUP_CONCAT(DISTINCT tags.display_name) AS tags
        FROM article_references
        LEFT JOIN article_tags ON article_tags.article_id = article_references.id
        LEFT JOIN tags ON tags.id = article_tags.tag_id
        LEFT JOIN article_tag_feedback
          ON article_tag_feedback.article_id = article_tags.article_id
          AND article_tag_feedback.tag_id = article_tags.tag_id
        LEFT JOIN tag_scores ON tag_scores.tag_id = article_tags.tag_id
        LEFT JOIN digest_items ON digest_items.article_id = article_references.id
        WHERE DATE(COALESCE(article_references.processed_at, CURRENT_TIMESTAMP)) = ?
          AND digest_items.article_id IS NULL
        GROUP BY article_references.id
        HAVING has_dislike = 0
        ORDER BY score DESC, article_references.processed_at DESC
        LIMIT ?
        """,
        (digest_date, limit),
    ).fetchall()

    return [_row_to_article(row) for row in rows]


def fetch_temporary_fulltext(article: DigestArticle, config: AgentConfig) -> str:
    if not is_fulltext_fetch_allowed(article.url, config):
        return ""

    time.sleep(max(0.0, config.rate_limit_seconds))
    request = Request(article.url, headers={"user-agent": config.user_agent})

    try:
        with urlopen(request, timeout=config.request_timeout_seconds) as response:
            content_type = response.headers.get("content-type", "")
            if "text/html" not in content_type.lower():
                return ""
            # Publisher pages often place the article body well after the HTML head,
            # scripts and navigation. Keep the extracted text capped, but fetch enough
            # markup to actually reach it.
            raw = response.read(max(config.fulltext_max_chars * 50, 500_000))
    except Exception:
        return ""

    html = raw.decode("utf-8", errors="replace")
    parser = MainTextExtractor()
    parser.feed(html)
    return sanitize_article_text(parser.text())[:config.fulltext_max_chars]


def create_digest_run(
    connection: sqlite3.Connection,
    digest_date: str,
    output_file: str,
    article_count: int,
    model: str,
    status: str,
) -> int:
    cursor = connection.execute(
        """
        INSERT INTO digest_runs (digest_date, created_at, output_file, article_count, model, status)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (digest_date, datetime.utcnow().isoformat(timespec="seconds"), output_file, article_count, model, status),
    )
    connection.commit()
    return int(cursor.lastrowid)


def save_digest_item(connection: sqlite3.Connection, digest_run_id: int, item) -> None:
    connection.execute(
        """
        INSERT INTO digest_items (
          digest_run_id, article_id, title, url, source, score, summary, reason, created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            digest_run_id,
            item.article.article_id,
            item.article.title,
            item.article.url,
            item.article.source,
            item.article.score,
            item.summary.summary,
            item.reason,
            datetime.utcnow().isoformat(timespec="seconds"),
        ),
    )
    connection.commit()


def _row_to_article(row: sqlite3.Row) -> DigestArticle:
    url = str(row["url"] or "")
    return DigestArticle(
        article_id=int(row["article_id"]),
        title=_title_from_url(url),
        url=url,
        source=_source_from_url(url),
        date=str(row["processed_at"] or ""),
        score=float(row["score"] or 0),
        tags=[tag for tag in str(row["tags"] or "").split(",") if tag],
        description="",
    )


def _source_from_url(url: str) -> str:
    cleaned = url.split("//", 1)[-1].split("/", 1)[0]
    return cleaned.removeprefix("www.")


def _title_from_url(url: str) -> str:
    path = url.split("?", 1)[0].rstrip("/").split("/")[-1]
    title = path.replace("-", " ").replace("_", " ").strip()
    return title[:120] or _source_from_url(url) or "Artikel"
