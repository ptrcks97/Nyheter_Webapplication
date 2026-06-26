# Nyheter

Nyheter ist ein persoenlicher RSS-Reader fuer aktuelle Nachrichten. Die Anwendung laedt konfigurierte RSS- und Atom-Feeds, kategorisiert neue Artikel optional mit OpenAI, lernt aus Like/Dislike-Feedback und zeigt die passendsten Artikel zuerst an. Ein optionaler lokaler Python-Agent erzeugt daraus einen HTML-Digest mit Ollama.

## Features

- RSS- und Atom-Feeds aus einer lokalen Feed-Konfiguration laden
- Nur Artikel des aktuellen Tages anzeigen und Anzeigen ausfiltern
- Pro Quelle die Anzahl der beruecksichtigten Artikel begrenzen
- Artikel mit OpenAI in Haupt- und Untertags klassifizieren
- Klassifikationen, Feedback und gewichtete Tag-Scores in SQLite speichern
- Bereits bewertete Artikel aus dem Feed ausblenden
- Lokale Datenbankansicht im Browser bereitstellen
- Lokalen HTML-Digest mit Ollama erstellen

## Tech Stack

- Node.js mit dem nativen HTTP-Server und `node:sqlite`
- Browser-Frontend mit HTML, CSS und JavaScript ohne Framework
- SQLite als lokale Datenbank
- OpenAI Responses API fuer die optionale Klassifikation
- Python-Standardbibliothek und Ollama fuer den optionalen Digest-Agent
- Docker Compose fuer die App und den lokalen Ollama-Dienst

## Voraussetzungen

- Node.js 22 empfohlen; `package.json` verlangt mindestens Node.js 20
- Python 3.10 oder neuer fuer den Digest-Agent
- Ein OpenAI-API-Schluessel fuer automatische Klassifikationen
- Docker und Docker Compose, falls die Container-Variante genutzt wird

## Installation

```bash
git clone <repository-url>
cd nyheter
copy .env.example .env
copy src\feeds_example.js src\feeds.js
```

Passe danach `.env` und `src/feeds.js` an. `src/feeds.js` ist absichtlich nicht versioniert, damit persoenliche Feed-URLs lokal bleiben.

## Lokal starten

```bash
npm start
```

Die Anwendung ist danach unter `http://localhost:3000` erreichbar. Fuer die Entwicklung mit automatischem Neustart:

```bash
npm run dev
```

## Konfiguration

Die wichtigsten Variablen stehen in `.env.example`.

```env
PORT=3000
TIME_ZONE=Europe/Zurich
DATABASE_PATH=./data/articles.db
DATABASE_SCHEMA_PATH=./article_db.sql
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini
```

Details zu allen App- und Digest-Variablen: [Konfiguration](docs/configuration.md).

## Digest mit Ollama

Starte Ollama optional als lokalen Container und lade das konfigurierte Modell:

```bash
docker compose -f docker-compose.ollama.yml up -d
docker exec -it nyheter-ollama ollama pull qwen2.5:0.5b
python -m agent.digest_agent --date today --limit 5
```

Der Digest wird als HTML-Datei in `digests/` abgelegt. Weitere Details: [Digest-Agent](docs/digest_agent.md).

## Docker

```bash
docker compose up --build
```

`./data` wird in den Container eingebunden. Die SQLite-Datei bleibt daher auf dem Host erhalten.

## Projektstruktur

```text
agent/       Optionaler lokaler Python-Digest-Agent
docs/        Architektur-, Betriebs- und Entwicklerdokumentation
public/      Browser-Frontend
src/         Node-Server, RSS-, Datenbank- und OpenAI-Logik
tests/       Tests fuer den Digest-Agent
article_db.sql  SQLite-Schema und Tag-Taxonomie
```

## Qualitaetssicherung

Das Projekt besitzt derzeit keinen JavaScript-Linter, keinen Typecheck und keinen Build-Schritt. Die vorhandenen Python-Tests und Syntaxpruefungen lassen sich so ausfuehren:

```bash
node --check src/server.js
node --check src/rssService.js
python -m py_compile agent/*.py
python -m unittest discover -s tests
docker compose config
```

Mehr dazu: [Testing](docs/testing.md).

## Dokumentation

- [Architektur](docs/architecture.md)
- [Entwicklung](docs/development.md)
- [Konfiguration](docs/configuration.md)
- [HTTP API](docs/api.md)
- [Deployment](docs/deployment.md)
- [Testing](docs/testing.md)

## Content and RSS Feed Notice

Nyheter ist als persoenlicher RSS-Reader gedacht. Es speichert RSS-Metadaten wie Titel, Beschreibung, Quelle, Datum und Original-URL lokal. Volltexte werden von der Webanwendung nicht gespeichert; der optionale Digest-Agent kann sie nur temporaer und unter Beachtung seiner Konfiguration abrufen.

Nutzer sind dafuer verantwortlich, dass ihre konfigurierten RSS-Feeds, Publisher-Bedingungen und die optionale Volltext-Nutzung rechtlich zulaessig sind. Die Anwendung umgeht keine Paywalls, Logins, Captchas oder Anti-Bot-Schutzmechanismen.

## Lizenz

MIT. Siehe [LICENSE.md](LICENSE.md).
