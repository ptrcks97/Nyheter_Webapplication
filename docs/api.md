# HTTP API

Die API wird durch `src/server.js` bereitgestellt. Alle Antworten verwenden JSON mit UTF-8, ausser statischen Dateien.

| Route | Methode | Beschreibung |
| --- | --- | --- |
| `/api/feeds` | `GET` | Konfigurierte Feed-Metadaten inklusive Limit |
| `/api/news` | `GET` | Aktuelle, unbewertete und nach Praeferenz sortierte Artikel |
| `/api/database` | `GET` | Kurzinfo zur SQLite-Datenbank |
| `/api/database/content` | `GET` | Inhalte der relevanten Datenbanktabellen |
| `/api/categorize` | `POST` | Einen Artikel manuell klassifizieren und speichern |
| `/api/feedback` | `POST` | Like oder Dislike fuer alle Tags eines Artikels speichern |

## `POST /api/categorize`

```json
{
  "title": "Artikelueberschrift",
  "description": "Kurzbeschreibung",
  "url": "https://publisher.example/article"
}
```

Mindestens `title` oder `description` muss gesetzt sein. Die Antwort enthaelt die validierten Haupt- und Untertags sowie die gespeicherte Artikelreferenz.

## `POST /api/feedback`

```json
{
  "url": "https://publisher.example/article",
  "value": 1
}
```

`value` ist `1` fuer Like und `-1` fuer Dislike. Der Artikel muss zuvor klassifiziert worden sein.

## Fehler

Bei einem Fehler antwortet der Server mit einem JSON-Objekt mit `error` und gegebenenfalls `message`. Einzelne Feed-Fehler werden bei `GET /api/news` im Feld `errors` zurueckgegeben, damit andere Quellen weiter sichtbar bleiben.
