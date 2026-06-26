from datetime import datetime
from html import escape
from pathlib import Path

from .agent_models import DigestItem


def next_output_path(output_dir: Path, digest_date: str, overwrite: bool = False) -> Path:
    output_dir.mkdir(parents=True, exist_ok=True)
    base_path = output_dir / f"digest_{digest_date}.html"

    if overwrite or not base_path.exists():
        return base_path

    index = 2
    while True:
        candidate = output_dir / f"digest_{digest_date}_{index}.html"
        if not candidate.exists():
            return candidate
        index += 1


def render_digest(digest_date: str, items: list[DigestItem], created_at: datetime | None = None) -> str:
    created = created_at or datetime.now()
    article_markup = "\n".join(render_item(item) for item in items)
    return f"""<!doctype html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Daily Digest - {escape(digest_date)}</title>
  <style>
    :root {{
      color-scheme: light;
      --bg: #dff4f8;
      --surface: #ffffff;
      --surface-soft: #f5fbfc;
      --primary: #ff7373;
      --primary-hover: #e95f63;
      --text: #2e3a46;
      --heading: #263440;
      --muted: #637584;
      --border: #c7e0e6;
      --radius-card: 18px;
      --radius-button: 14px;
      --shadow-soft: 0 8px 24px rgba(38, 52, 64, 0.06);
      --shadow-raised: 0 18px 45px rgba(38, 52, 64, 0.1);
    }}
    * {{ box-sizing: border-box; }}
    body {{
      margin: 0;
      background: var(--bg);
      color: var(--text);
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      line-height: 1.6;
    }}
    main {{
      width: min(1020px, calc(100% - 36px));
      margin: 40px auto 72px;
    }}
    header {{
      padding: 32px;
      margin-bottom: 24px;
      background: var(--surface);
      border-radius: var(--radius-card);
      box-shadow: var(--shadow-raised);
    }}
    .kicker {{
      margin: 0 0 8px;
      color: #34718a;
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }}
    h1 {{
      margin: 0;
      color: var(--heading);
      font-size: clamp(2rem, 5vw, 3.5rem);
      line-height: 1.05;
    }}
    .meta {{
      margin: 14px 0 0;
      color: var(--muted);
    }}
    article {{
      margin-top: 20px;
      padding: 28px;
      background: var(--surface);
      border-radius: var(--radius-card);
      box-shadow: var(--shadow-soft);
      transition: transform 160ms ease, box-shadow 160ms ease;
    }}
    article h2 {{
      margin: 0 0 8px;
      color: var(--heading);
      font-size: clamp(1.3rem, 3vw, 1.8rem);
      line-height: 1.18;
    }}
    .article-meta, .tags, .concepts {{
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      color: var(--muted);
      font-size: 0.9rem;
    }}
    .tag {{
      display: inline-flex;
      min-height: 27px;
      padding: 0 10px;
      border-radius: 999px;
      background: #fff0ee;
      color: #a24d51;
      font-weight: 700;
      font-size: 0.82rem;
    }}
    .button {{
      display: inline-flex;
      margin-top: 18px;
      padding: 11px 16px;
      border-radius: var(--radius-button);
      background: var(--primary);
      color: #fff;
      font-weight: 800;
      text-decoration: none;
      box-shadow: 0 8px 18px rgba(255, 115, 115, 0.24);
    }}
    .summary {{ color: #506371; }}
    ul {{ margin: 16px 0; padding-left: 20px; color: #506371; }}
    li + li {{ margin-top: 5px; }}
    strong {{ color: var(--heading); }}
    @media (hover: hover) {{
      article:hover {{ box-shadow: var(--shadow-raised); transform: translateY(-2px); }}
      .button:hover {{ background: var(--primary-hover); }}
    }}
    @media (max-width: 620px) {{
      main {{ width: min(100% - 28px, 1020px); margin-top: 22px; }}
      header, article {{ padding: 22px; }}
    }}
    @media (prefers-reduced-motion: reduce) {{
      *, *::before, *::after {{ transition-duration: 0.01ms !important; }}
    }}
  </style>
</head>
<body>
  <main>
    <header>
      <p class="kicker">Nyheter Local Digest</p>
      <h1>Daily Digest - {escape(digest_date)}</h1>
      <p class="meta">Erstellt: {escape(created.isoformat(timespec="seconds"))} · Artikel: {len(items)}</p>
    </header>
    {article_markup}
  </main>
</body>
</html>
"""


def render_item(item: DigestItem) -> str:
    article = item.article
    summary = item.summary
    key_points = "".join(f"<li>{escape(point)}</li>" for point in summary.key_points)
    tags = "".join(f'<span class="tag">{escape(tag)}</span>' for tag in article.tags)
    concepts = "".join(f'<span class="tag">{escape(concept)}</span>' for concept in summary.concepts)

    return f"""<article>
  <div class="article-meta">
    <span>{escape(article.source or "Quelle unbekannt")}</span>
    <span>{escape(article.date or "")}</span>
    <span>Score {article.score:.2f}</span>
  </div>
  <h2>{escape(article.title)}</h2>
  <p class="summary">{escape(summary.summary)}</p>
  {f"<ul>{key_points}</ul>" if key_points else ""}
  {f"<p><strong>Warum relevant:</strong> {escape(summary.why_relevant)}</p>" if summary.why_relevant else ""}
  {f'<div class="tags">{tags}</div>' if tags else ""}
  {f'<p><strong>Konzepte:</strong></p><div class="concepts">{concepts}</div>' if concepts else ""}
  <a class="button" href="{escape(article.url)}" rel="noreferrer" target="_blank">Original lesen</a>
</article>"""
