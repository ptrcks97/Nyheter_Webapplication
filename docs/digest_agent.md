# Nyheter Digest Agent

Der Digest-Agent erstellt aus bereits lokal gespeicherten Artikel-Referenzen einen lokalen HTML-Digest. Er liest Tags, Scores und Feedback aus SQLite, waehlt passende Artikel aus und fragt fuer kurze Zusammenfassungen ausschliesslich eine lokale Ollama-HTTP-API ab.

## Start mit Ollama

Ollama kann lokal installiert sein oder mit Docker Compose gestartet werden:

```bash
docker compose -f docker-compose.ollama.yml up -d
```

Danach muss das gewuenschte Modell in Ollama verfuegbar sein, zum Beispiel:

```bash
docker exec -it nyheter-ollama ollama pull qwen2.5:0.5b
```

## CLI

Der Agent wird manuell gestartet:

```bash
python -m agent.digest_agent --date today --limit 5
python -m agent.digest_agent --date 2026-06-26
python -m agent.digest_agent --dry-run
python -m agent.digest_agent --date today --overwrite
```

Ohne `--overwrite` wird eine bestehende Datei nicht still ueberschrieben. Der Agent erzeugt dann Namen wie `digest_YYYY-MM-DD_2.html`.

## ENV-Variablen

```env
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5:0.5b
DIGEST_OUTPUT_DIR=digests
AGENT_MAX_ARTICLES_PER_DIGEST=5
AGENT_FETCH_FULLTEXT=false
AGENT_RESPECT_ROBOTS_TXT=true
AGENT_STORE_FULLTEXT=false
AGENT_USER_AGENT=NyheterDigestAgent/1.0 (+personal-use)
AGENT_REQUEST_TIMEOUT_SECONDS=180
AGENT_OLLAMA_RETRIES=1
AGENT_FULLTEXT_MAX_CHARS=10000
AGENT_RATE_LIMIT_SECONDS=1.0
```

Beim ersten Lauf kann Ollama laenger brauchen, weil das Modell in den Speicher geladen wird. Falls einzelne Artikel mit `timed out` abbrechen, `AGENT_REQUEST_TIMEOUT_SECONDS` in `.env` weiter erhoehen, zum Beispiel auf `300`.

## Compliance-Hinweise

Standardmaessig nutzt der Agent RSS-/DB-Metadaten und speichert keine Volltexte. Volltext-Abruf ist deaktiviert, respektiert bei Aktivierung `robots.txt`, setzt einen User-Agent, nutzt Rate-Limits und speichert keine vollstaendigen HTML-Seiten oder Bilder.

Der Agent umgeht keine Paywalls, Logins, Captchas oder Anti-Bot-Schutzmechanismen. Nutzer sind selbst dafuer verantwortlich, dass ihre Feed-Konfiguration und eine optionale Volltext-Nutzung mit den jeweiligen Publisher-Bedingungen vereinbar sind.

## Datenbank

Der Agent erstellt additiv die Tabellen `digest_runs` und `digest_items` aus `agent/migrations/001_digest_tables.sql`. Bestehende RSS-, Tag-, Score- und OpenAI-Logik wird nicht ersetzt.
