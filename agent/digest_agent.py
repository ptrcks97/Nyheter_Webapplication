import argparse
from datetime import datetime
import sys

from .agent_config import load_config, resolve_digest_date
from .agent_models import DigestItem
from .article_reader import (
    apply_digest_migrations,
    connect_database,
    create_digest_run,
    fetch_temporary_fulltext,
    save_digest_item,
    select_digest_articles,
)
from .digest_renderer import next_output_path, render_digest
from .ollama_client import OllamaClient


def main(argv: list[str] | None = None) -> int:
    """Run one local digest generation without modifying the main RSS workflow."""
    parser = argparse.ArgumentParser(description="Create a local Nyheter HTML digest with Ollama.")
    parser.add_argument("--date", default="today", help="Digest date as YYYY-MM-DD or 'today'.")
    parser.add_argument("--limit", type=int, default=None, help="Maximum number of articles.")
    parser.add_argument("--dry-run", action="store_true", help="Show selected articles without writing files or DB rows.")
    parser.add_argument("--overwrite", action="store_true", help="Overwrite digest_YYYY-MM-DD.html if it exists.")
    args = parser.parse_args(argv)

    config = load_config()
    digest_date = resolve_digest_date(args.date)
    limit = args.limit or config.max_articles_per_digest

    print("Start Agent Run")
    print(f"Datum: {digest_date}")
    print(f"Limit: {limit}")
    print(f"Datenbank: {config.database_path}")

    if not config.database_path.exists():
        print("Fehler: Datenbank wurde nicht gefunden. Starte zuerst die Nyheter-App.", file=sys.stderr)
        return 1

    ollama = OllamaClient(config)
    ollama_available = ollama.is_available()
    print(f"Ollama erreichbar: {'ja' if ollama_available else 'nein'}")

    with connect_database(config) as connection:
        apply_digest_migrations(connection)
        articles = select_digest_articles(connection, digest_date, limit)
        print(f"Ausgewaehlte Artikel: {len(articles)}")

        if args.dry_run:
            for article in articles:
                print(f"- #{article.article_id} score={article.score:.2f} {article.title} ({article.url})")
            return 0

        if not ollama_available:
            print("Fehler: Ollama ist nicht erreichbar. Starte Ollama lokal oder via Docker Compose.", file=sys.stderr)
            return 2

        items: list[DigestItem] = []
        for article in articles:
            try:
                fulltext = fetch_temporary_fulltext(article, config)
                summary = ollama.summarize(article, fulltext)
                if summary.error:
                    print(f"Artikel #{article.article_id}: {summary.error}")
                reason = summary.why_relevant or "Nach Score und Tags fuer den Digest ausgewaehlt."
                items.append(DigestItem(article=article, summary=summary, reason=reason))
            except Exception as error:
                print(f"Artikel #{article.article_id}: Fehler {error}")

        output_path = next_output_path(config.digest_output_dir, digest_date, args.overwrite)
        html = render_digest(digest_date, items, datetime.now())
        output_path.write_text(html, encoding="utf-8")

        run_id = create_digest_run(
            connection,
            digest_date,
            str(output_path),
            len(items),
            config.ollama_model,
            "completed",
        )
        for item in items:
            save_digest_item(connection, run_id, item)

        print(f"Ausgabe-Datei: {output_path}")
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
