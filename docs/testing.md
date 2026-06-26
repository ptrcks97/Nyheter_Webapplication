# Testing

## Vorhandene Tests

Die automatisierten Tests befinden sich unter `tests/` und decken Kernteile des Digest-Agenten ab: HTML-Rendering, Parsing von Ollama-Antworten, Bereinigung des Volltextkontexts und CLI-Verhalten ohne Datenbank.

```bash
python -m unittest discover -s tests
```

## Syntaxpruefungen

```bash
node --check src/server.js
node --check src/rssService.js
node --check src/database.js
node --check src/openaiService.js
node --check public/app.js
python -m py_compile agent/*.py
```

## Container-Konfiguration

```bash
docker compose config
docker compose -f docker-compose.ollama.yml config
```

## Aktuelle Luecken

Es gibt noch keinen JavaScript-Test-Runner, Linter, Formatter oder Typecheck. Derzeit sollten Aenderungen an `src/` mindestens mit den Syntaxpruefungen getestet werden. Ein spaeterer, bewusst kleiner Ausbau mit Node-eigenem `node:test` waere sinnvoll, insbesondere fuer RSS-Normalisierung, Datenbankzugriffe und API-Routen.
