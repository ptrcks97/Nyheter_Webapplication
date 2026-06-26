# Architektur

## Ziel

Nyheter ist ein lokaler, persoenlicher RSS-Reader. Die Kernanwendung besteht aus einem kleinen Node.js-HTTP-Server und einem statischen Browser-Frontend. Der optionale Digest-Agent ist bewusst getrennt und verwendet nur lokale Ollama-Aufrufe fuer Zusammenfassungen.

## Komponenten

| Bereich | Verantwortung |
| --- | --- |
| `src/server.js` | HTTP-Routen, Tagesfilter, Klassifikation und Ranking koordinieren |
| `src/rssService.js` | Feeds laden, XML normalisieren, Anzeigen entfernen und Quellenlimits anwenden |
| `src/database.js` | SQLite initialisieren, Klassifikationen und Feedback speichern |
| `src/openaiService.js` | Haupt- und Untertags ueber die OpenAI Responses API ermitteln |
| `public/` | Nachrichten- und Datenbankansicht im Browser rendern |
| `agent/` | Lokalen HTML-Digest aus SQLite-Daten und Ollama erzeugen |
| `article_db.sql` | Grundschema und Tag-Taxonomie fuer eine neue Datenbank |

## Datenfluss der Webanwendung

1. Der Browser ruft `GET /api/news` auf.
2. Der Server laedt alle in `src/feeds.js` definierten Feeds parallel.
3. Der RSS-Service entfernt Anzeigen, sortiert je Quelle nach Datum und begrenzt die Anzahl anhand von `feed.limit`.
4. Der Server behaelt nur Artikel des aktuellen Tages und entfernt bereits bewertete URLs.
5. Bereits gespeicherte Klassifikationen werden aus SQLite geladen. Unklassifizierte Artikel gehen nacheinander an OpenAI, zuerst fuer Haupttags und danach fuer Untertags.
6. Die validierte Klassifikation wird in SQLite gespeichert.
7. Der Server berechnet aus den gewichteten Tag-Scores eine persoenliche Reihenfolge und antwortet als JSON.
8. Das Browser-Frontend rendert Artikel, Tags, Scores und Like/Dislike-Aktionen.

## Datenfluss des Digest-Agenten

1. `python -m agent.digest_agent` initialisiert additive Digest-Tabellen.
2. Der Agent waehlt fuer den angegebenen Tag maximal fuenf noch nicht gedigestete Artikel nach persoenlichem Score aus.
3. Falls aktiviert, wird der Volltext nur temporaer abgerufen und vor dem Ollama-Aufruf bereinigt.
4. Ollama erstellt eine strukturierte Zusammenfassung.
5. Der Agent erzeugt einen eigenstaendigen HTML-Digest und speichert Metadaten in `digest_runs` sowie `digest_items`.

## Persistenz

Die Hauptdatenbank liegt standardmaessig unter `data/articles.db`. Docker bindet dieses Verzeichnis in den App-Container ein. Die Tabellen fuer Digest-Laeufe werden additiv durch `agent/migrations/001_digest_tables.sql` angelegt.

## Architekturentscheidungen

- Keine Frameworks: Die Anwendung ist absichtlich mit Plattform-APIs implementiert, damit Betrieb und Abhaengigkeiten klein bleiben.
- Feed-Konfiguration lokal: `src/feeds.js` ist ignoriert; `src/feeds_example.js` dient als Vorlage und verhindert, dass persoenliche Quellen versehentlich committed werden.
- Zwei KI-Aufgaben: OpenAI klassifiziert Tags fuer die Webanwendung. Ollama fasst nur lokal fuer den Digest zusammen.
