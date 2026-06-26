# Deployment

## App-Container

Die Hauptanwendung wird mit `compose.yaml` gebaut und auf Port 3000 veroeffentlicht.

```bash
docker compose up --build -d
```

Das Host-Verzeichnis `./data` wird nach `/app/data` eingebunden. Dadurch bleiben SQLite-Daten bei einem Container-Neustart erhalten. `article_db.sql` wird nur lesbar eingebunden und dient beim ersten Datenbankstart als Grundlage.

## Ollama

Der lokale Ollama-Dienst wird getrennt betrieben:

```bash
docker compose -f docker-compose.ollama.yml up -d
```

Die Modelle liegen im Docker-Volume `ollama_models`. Der Digest-Agent kann auf dem Host mit `OLLAMA_BASE_URL=http://localhost:11434` darauf zugreifen.

## Betriebshinweise

- `.env`, `src/feeds.js`, die SQLite-Datenbank und Digests sind lokale Laufzeitdaten und nicht fuer Git gedacht.
- Der App-Container ist fuer einen persoenlichen Betrieb ausgelegt. Fuer einen oeffentlichen Dienst fehlen absichtlich Authentifizierung, TLS-Terminierung, Rate Limiting und Observability.
- Sichere regelmaessig `data/articles.db`, wenn Bewertungen und Klassifikationen erhalten bleiben sollen.
- Nach einer Aenderung an Umgebungsvariablen den betroffenen Container neu erstellen oder neu starten.
