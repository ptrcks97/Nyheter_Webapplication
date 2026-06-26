from html.parser import HTMLParser
from urllib.parse import urlparse
from urllib.robotparser import RobotFileParser

from .agent_config import AgentConfig


def is_fulltext_fetch_allowed(url: str, config: AgentConfig) -> bool:
    if not config.fetch_fulltext:
        return False

    parsed = urlparse(url)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        return False

    blocked_markers = ("login", "signin", "paywall", "captcha")
    lowered = url.lower()
    if any(marker in lowered for marker in blocked_markers):
        return False

    if config.respect_robots_txt:
        return check_robots_txt(url, config.user_agent)

    return True


def check_robots_txt(url: str, user_agent: str) -> bool:
    parsed = urlparse(url)
    robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"
    parser = RobotFileParser()
    parser.set_url(robots_url)

    try:
        parser.read()
    except Exception:
        return False

    return parser.can_fetch(user_agent, url)


def sanitize_article_text(text: str) -> str:
    cleaned = " ".join(str(text or "").split())
    return cleaned.strip()


def should_store_fulltext(config: AgentConfig | None = None) -> bool:
    if config is None:
        return False

    # Storing full article text can have copyright implications. Keep this off
    # unless the user has explicitly checked the relevant publisher terms.
    return bool(config.store_fulltext)


class MainTextExtractor(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self._ignored_depth = 0
        self._chunks: list[str] = []

    def handle_starttag(self, tag: str, attrs) -> None:
        if tag.lower() in {"script", "style", "noscript", "svg", "nav", "footer", "header"}:
            self._ignored_depth += 1

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() in {"script", "style", "noscript", "svg", "nav", "footer", "header"}:
            self._ignored_depth = max(0, self._ignored_depth - 1)

    def handle_data(self, data: str) -> None:
        if self._ignored_depth == 0:
            value = data.strip()
            if value:
                self._chunks.append(value)

    def text(self) -> str:
        return sanitize_article_text(" ".join(self._chunks))
