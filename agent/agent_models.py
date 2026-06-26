from dataclasses import dataclass, field


@dataclass(frozen=True)
class DigestArticle:
    article_id: int
    title: str
    url: str
    source: str | None
    date: str | None
    score: float
    tags: list[str] = field(default_factory=list)
    description: str = ""


@dataclass(frozen=True)
class ArticleSummary:
    summary: str
    key_points: list[str] = field(default_factory=list)
    why_relevant: str = ""
    concepts: list[str] = field(default_factory=list)
    error: str | None = None


@dataclass(frozen=True)
class DigestItem:
    article: DigestArticle
    summary: ArticleSummary
    reason: str = ""
