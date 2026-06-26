# Entwicklung

## Lokale Einrichtung

1. Node.js und Python installieren.
2. `.env.example` nach `.env` kopieren.
3. `src/feeds_example.js` nach `src/feeds.js` kopieren und eigene Feeds eintragen.
4. Einen `OPENAI_API_KEY` setzen, wenn die automatische Klassifikation verwendet werden soll.

Die Node-Anwendung hat keine externen npm-Abhaengigkeiten. `npm install` ist daher nicht erforderlich, kann aber fuer eine lokale Standardumgebung ausgefuehrt werden.

## Startbefehle

```bash
npm start
npm run dev
```

Der Entwicklungsmodus verwendet `node --watch` und startet den Server bei Aenderungen unter `src/` neu.

## Feed-Konfiguration

Jeder Feed braucht mindestens `id`, `name`, `url`, `type` und `fieldMap`. Mit `limit` wird festgelegt, wie viele der neuesten Artikel einer Quelle vor dem KI-Durchlauf beruecksichtigt werden.

```js
{
  id: "example",
  name: "Example Feed",
  url: "https://example.com/rss.xml",
  type: "technology",
  limit: 10,
  fieldMap: {
    title: ["title"],
    date: ["published", "updated", "pubDate"],
    description: ["description", "summary"],
    url: ["link", "id"]
  }
}
```

## Arbeitsweise

- Aendere Schema und Migrationen nur additiv; vorhandene SQLite-Daten sollen weiter lesbar bleiben.
- API-Antworten sind Teil der Browser-Vertragsflaeche. Aendere sie nur zusammen mit dem Frontend und der API-Dokumentation.
- Starte beim Testen von `/api/news` nur bewusst einen Abruf: Unklassifizierte Artikel koennen OpenAI-Aufrufe ausloesen.
- Erzeuge keinen Digest in Tests gegen die Produktionsdatenbank. Verwende bei Bedarf `DATABASE_PATH` mit einer temporaeren Datei.

## Stil

- JavaScript bleibt ESM und nutzt Plattform-APIs.
- Python-Code nutzt die Standardbibliothek und Typannotationen fuer zentrale Schnittstellen.
- Kommentare erklaeren Entscheidungen oder Workarounds, nicht offensichtliche Syntax.
