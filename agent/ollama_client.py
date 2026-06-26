import json
import re
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from .agent_config import AgentConfig
from .agent_models import ArticleSummary, DigestArticle


SUMMARY_SCHEMA = {
    "type": "object",
    "properties": {
        "summary": {"type": "string"},
        "key_points": {"type": "array", "items": {"type": "string"}},
        "why_relevant": {"type": "string"},
        "concepts": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["summary", "key_points", "why_relevant", "concepts"],
}


class OllamaClient:
    def __init__(self, config: AgentConfig) -> None:
        self.config = config

    def is_available(self) -> bool:
        request = Request(f"{self.config.ollama_base_url}/api/tags", method="GET")
        try:
            with urlopen(request, timeout=5) as response:
                return 200 <= response.status < 300
        except (HTTPError, URLError, TimeoutError, OSError):
            return False

    def summarize(self, article: DigestArticle, fulltext: str | None = None) -> ArticleSummary:
        prompt = build_prompt(article, prepare_article_context(fulltext))
        payload = {
            "model": self.config.ollama_model,
            "prompt": prompt,
            "stream": False,
            "format": SUMMARY_SCHEMA,
            "keep_alive": "10m",
            "options": {
                "temperature": 0.2,
                "num_predict": 300
            }
        }

        raw = ""
        last_error = None
        try:
            for _attempt in range(self.config.ollama_retries + 1):
                request = Request(
                    f"{self.config.ollama_base_url}/api/generate",
                    data=json.dumps(payload).encode("utf-8"),
                    headers={"content-type": "application/json"},
                    method="POST",
                )
                try:
                    with urlopen(request, timeout=self.config.request_timeout_seconds) as response:
                        raw = response.read().decode("utf-8")
                        last_error = None
                        break
                except (HTTPError, URLError, TimeoutError, OSError) as error:
                    last_error = error

            if last_error is not None:
                raise last_error
        except (HTTPError, URLError, TimeoutError, OSError) as error:
            return ArticleSummary(
                summary="Keine lokale Zusammenfassung verfuegbar.",
                error=f"Ollama request failed: {error}",
            )

        try:
            data = json.loads(raw)
            content = data.get("response", "")
            return parse_summary(content)
        except (json.JSONDecodeError, TypeError, ValueError) as error:
            return ArticleSummary(
                summary="Keine lokale Zusammenfassung verfuegbar.",
                error=f"Ollama response could not be parsed: {error}",
            )


def build_prompt(article: DigestArticle, fulltext: str | None = None) -> str:
    text = fulltext or ""
    return f"""
Schreibe auf Deutsch. Du erstellst eine faktenbasierte Artikelzusammenfassung.
Nutze fuer Fakten ausschliesslich den Abschnitt ARTIKELTEXT. Titel, Beschreibung und Tags dienen nur als Orientierung.
Ignoriere Navigation, Werbung, Abo-Angebote, Login-Hinweise, Platzhalter wie ${{...}} und andere Seitenelemente.
Wiederhole nicht bloss Titel, Tags oder die Frage nach der Relevanz. Erfinde keine Informationen.
Nenne konkrete Fakten, Zahlen, Produkte, Personen oder Folgen aus dem Artikeltext, sofern sie vorhanden sind.
Verweise nicht darauf, dass du ein KI-Modell bist.

Gib ausschliesslich gueltiges JSON in dieser Struktur aus:
{{
  "summary": "Genau 3 zusammenhaengende Saetze mit den konkreten Kernaussagen des Artikels. Schreibe deutlich kuerzer als der Artikeltext.",
  "key_points": ["Konkrete Kernaussage 1", "Konkrete Kernaussage 2", "Konkrete Kernaussage 3"],
  "why_relevant": "Ein kurzer Satz, der sich auf Inhalt und Tags bezieht.",
  "concepts": ["Konzept 1", "Konzept 2"]
}}

TITEL: {article.title}
BESCHREIBUNG: {article.description}
TAGS: {", ".join(article.tags)}

ARTIKELTEXT START
{text}
ARTIKELTEXT ENDE
""".strip()


def parse_summary(content: str) -> ArticleSummary:
    try:
        parsed = _load_json_object(content)
    except json.JSONDecodeError:
        summary = _extract_json_string(content, "summary")
        if not summary:
            raise
        return ArticleSummary(
            summary=summary,
            key_points=_extract_json_strings(content, "key_points")[:5],
            why_relevant=_extract_json_string(content, "why_relevant"),
            concepts=_extract_json_strings(content, "concepts")[:8],
        )

    return ArticleSummary(
        summary=str(parsed.get("summary") or "Keine Zusammenfassung verfuegbar.").strip(),
        key_points=_string_list(parsed.get("key_points"))[:5],
        why_relevant=str(parsed.get("why_relevant") or "").strip(),
        concepts=_string_list(parsed.get("concepts"))[:8],
    )


def _load_json_object(content: str) -> dict[str, Any]:
    try:
        data = json.loads(content)
    except json.JSONDecodeError:
        start = content.find("{")
        end = content.rfind("}")
        if start == -1 or end == -1 or end <= start:
            raise
        data = json.loads(content[start:end + 1])

    if not isinstance(data, dict):
        raise ValueError("Expected a JSON object.")

    return data


def _string_list(value: Any) -> list[str]:
    if not isinstance(value, list):
        return []

    return [str(item).strip() for item in value if str(item).strip()]


def _extract_json_string(content: str, key: str) -> str:
    match = re.search(rf'"{re.escape(key)}"\s*:\s*"((?:\\.|[^"\\])*)', content, re.DOTALL)
    if not match:
        return ""

    return match.group(1).replace("\\n", " ").replace('\\"', '"').strip()


def _extract_json_strings(content: str, key: str) -> list[str]:
    match = re.search(rf'"{re.escape(key)}"\s*:\s*\[([^\]]*)', content, re.DOTALL)
    if not match:
        return []

    return [value.replace("\\n", " ").replace('\\"', '"').strip()
            for value in re.findall(r'"((?:\\.|[^"\\])*)', match.group(1))
            if value.strip()]


def prepare_article_context(fulltext: str | None, max_chars: int = 1800) -> str:
    """Keep factual article sentences while removing common publisher page chrome."""
    text = str(fulltext or "").strip()
    if not text:
        return ""

    ignored_markers = (
        "heise+ entdecken", "alle magazine im browser lesen", "newsletter",
        "push -nachrichten", "abo", "anmelden", "anzeige special", "${",
    )
    selected = []
    length = 0
    for sentence in re.split(r"(?<=[.!?])\s+", text):
        cleaned = re.sub(r"^(?:Anzeige\s*)+", "", sentence).strip()
        if len(cleaned) < 25 or any(marker in cleaned.lower() for marker in ignored_markers):
            continue
        if length + len(cleaned) + 1 > max_chars:
            break
        selected.append(cleaned)
        length += len(cleaned) + 1

    return " ".join(selected) or text[:max_chars]
