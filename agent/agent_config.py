from dataclasses import dataclass
from datetime import date
import os
from pathlib import Path


def _load_dotenv(path: Path) -> None:
    if not path.exists():
        return

    for line in path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in stripped:
            continue

        key, value = stripped.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        os.environ.setdefault(key, value)


def _as_bool(value: str | None, default: bool = False) -> bool:
    if value is None:
        return default

    return value.strip().lower() in {"1", "true", "yes", "on"}


def _as_int(value: str | None, default: int) -> int:
    try:
        return int(value) if value is not None else default
    except ValueError:
        return default


@dataclass(frozen=True)
class AgentConfig:
    database_path: Path
    digest_output_dir: Path
    ollama_base_url: str
    ollama_model: str
    max_articles_per_digest: int
    fetch_fulltext: bool
    respect_robots_txt: bool
    store_fulltext: bool
    user_agent: str
    request_timeout_seconds: int
    ollama_retries: int
    fulltext_max_chars: int
    rate_limit_seconds: float


def load_config() -> AgentConfig:
    project_root = Path(__file__).resolve().parent.parent
    _load_dotenv(project_root / ".env")

    database_path = Path(os.environ.get("DATABASE_PATH", "./data/articles.db"))
    if not database_path.is_absolute():
        database_path = project_root / database_path

    output_dir = Path(os.environ.get("DIGEST_OUTPUT_DIR", "digests"))
    if not output_dir.is_absolute():
        output_dir = project_root / output_dir

    return AgentConfig(
        database_path=database_path,
        digest_output_dir=output_dir,
        ollama_base_url=os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434").rstrip("/"),
        ollama_model=os.environ.get("OLLAMA_MODEL", "qwen2.5:0.5b"),
        max_articles_per_digest=_as_int(os.environ.get("AGENT_MAX_ARTICLES_PER_DIGEST"), 5),
        fetch_fulltext=_as_bool(os.environ.get("AGENT_FETCH_FULLTEXT"), False),
        respect_robots_txt=_as_bool(os.environ.get("AGENT_RESPECT_ROBOTS_TXT"), True),
        store_fulltext=_as_bool(os.environ.get("AGENT_STORE_FULLTEXT"), False),
        user_agent=os.environ.get("AGENT_USER_AGENT", "NyheterDigestAgent/1.0 (+personal-use)"),
        request_timeout_seconds=_as_int(os.environ.get("AGENT_REQUEST_TIMEOUT_SECONDS"), 180),
        ollama_retries=_as_int(os.environ.get("AGENT_OLLAMA_RETRIES"), 1),
        fulltext_max_chars=_as_int(os.environ.get("AGENT_FULLTEXT_MAX_CHARS"), 10000),
        rate_limit_seconds=float(os.environ.get("AGENT_RATE_LIMIT_SECONDS", "1.0")),
    )


def resolve_digest_date(value: str | None) -> str:
    if not value or value == "today":
        return date.today().isoformat()

    date.fromisoformat(value)
    return value
