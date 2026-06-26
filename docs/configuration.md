# Konfiguration

Nyheter liest `.env` beim Start. Werte aus einer bereits gesetzten Prozessumgebung haben Vorrang.

## Webanwendung

| Variable | Standard | Beschreibung |
| --- | --- | --- |
| `PORT` | `3000` | HTTP-Port des Node-Servers |
| `TIME_ZONE` | `Europe/Zurich` | Zeitzone fuer den Tagesfilter |
| `DATABASE_PATH` | `./data/articles.db` | Pfad zur SQLite-Datenbank |
| `DATABASE_SCHEMA_PATH` | `./article_db.sql` | Schema fuer eine neue Datenbank |
| `OPENAI_API_KEY` | leer | Schluessel fuer die Artikelklassifikation |
| `OPENAI_MODEL` | `gpt-4.1-mini` | Modell fuer die Klassifikation |

Ohne `OPENAI_API_KEY` bleiben bereits gespeicherte Klassifikationen sichtbar. Neue, unklassifizierte Artikel koennen nicht automatisch kategorisiert werden.

## Digest-Agent

| Variable | Standard | Beschreibung |
| --- | --- | --- |
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Lokale Ollama-HTTP-API |
| `OLLAMA_MODEL` | `qwen2.5:0.5b` | Lokales Zusammenfassungsmodell |
| `DIGEST_OUTPUT_DIR` | `digests` | Ausgabeordner fuer HTML-Digests |
| `AGENT_MAX_ARTICLES_PER_DIGEST` | `5` | Maximale Anzahl ausgewaehlter Artikel |
| `AGENT_FETCH_FULLTEXT` | `false` | Temporaren Volltext-Abruf aktivieren |
| `AGENT_RESPECT_ROBOTS_TXT` | `true` | `robots.txt` vor Volltext-Abrufen beachten |
| `AGENT_STORE_FULLTEXT` | `false` | Reservierte Sicherheitskonfiguration; Volltexte werden derzeit nicht gespeichert |
| `AGENT_USER_AGENT` | `NyheterDigestAgent/1.0 (+personal-use)` | User-Agent fuer Volltext-Abrufe |
| `AGENT_REQUEST_TIMEOUT_SECONDS` | `180` | HTTP-Timeout fuer Ollama und Volltext |
| `AGENT_OLLAMA_RETRIES` | `1` | Wiederholungen nach einem Ollama-Fehler |
| `AGENT_FULLTEXT_MAX_CHARS` | `10000` | Maximal temporaer verarbeitete Volltextzeichen |
| `AGENT_RATE_LIMIT_SECONDS` | `1.0` | Pause vor einem Volltext-Abruf |

`AGENT_FETCH_FULLTEXT=true` sollte nur fuer Quellen verwendet werden, deren Bedingungen automatisierte Abrufe erlauben. Der Agent umgeht keine Zugangsbeschraenkungen.
