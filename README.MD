# Nyheter

## Description

Nyheter is a lightweight personal RSS reader. It fetches configured RSS/Atom feeds on demand, exposes them through a small JavaScript API and renders a simple browser frontend.

## Features

- Fetches RSS and Atom feeds from configured technology news sources
- Shows title, source, date, description and a link to the original article
- Filters articles by source
- Automatically categorizes visible articles with OpenAI in two steps: root tags first, then up to 3 child tags per root tag
- Skips OpenAI categorization when an article already has saved tags
- Sorts articles by weighted tag scores so likely preferred articles appear first
- Stores categorized article references with their original publisher URL
- Validates AI classification output against the local tag database before saving
- Stores tag weights: root tags use `1`, child tags use `0.25`
- Captures article like/dislike feedback per assigned tag and calculates weighted tag scores
- Restores saved article tags after reload by matching RSS article URLs to the local database
- Shows only articles from the current day and hides articles after they have been rated
- Shows the current local SQLite database content in a second frontend view
- Provides JSON endpoints for feeds, news items and categorization

## Technologies

- Node.js
- HTML, CSS and browser JavaScript

## Installation

Make sure Node.js 20 or newer is installed.

Check your Node.js version:

```bash
node --version
```

## Usage

Start the app locally:

```bash
npm start
```

Then open `http://localhost:3000`.

For development with automatic restart:

```bash
npm run dev
```

Run with Docker Compose:

```bash
docker compose up --build
```

## Configuration

The server listens on `PORT`, defaulting to `3000`.

RSS feeds are configured in `src/feeds.js`.

The SQLite database is initialized from `article_db.sql` on first startup and stored locally:

```bash
DATABASE_PATH=./data/articles.db
DATABASE_SCHEMA_PATH=./article_db.sql
```

With Docker Compose, `./data` is mounted into the container at `/app/data`, so the database remains on the host while the container can read and write it.

OpenAI categorization uses these environment variables:

```bash
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-4.1-mini
```

## Project Structure

- `src/server.js` - HTTP server and API routes
- `src/database.js` - SQLite database initialization
- `src/openaiService.js` - OpenAI article categorization
- `src/rssService.js` - RSS/Atom fetching, parsing and normalization
- `src/feeds.js` - Feed configuration
- `public/` - Browser frontend assets

## Development


## Testing


## Roadmap


## Contributing

Contributions are welcome. Please create a new branch, make your changes, and open a merge request.


## Content and RSS Feed Notice

This application is intended to be used as a personal RSS reader. It stores RSS metadata locally, including article titles, descriptions, sources, publication dates and original article URLs. Full article content is not stored. When an article is opened, users are redirected to the original publisher website.

The application itself does not provide or distribute any third-party article content. RSS feeds are configured by the user after cloning or setting up the repository.

Users are solely responsible for ensuring that the RSS feeds they configure are used in accordance with the respective publisher’s terms of use, copyright rules and RSS feed policies. Before adding custom RSS feeds, users should review and follow the applicable terms of the content provider.

The author of this project is not responsible for RSS feed URLs added by users, for how users configure or operate the application, or for any misuse of third-party content.


## License

This project is licensed under the MIT License.
