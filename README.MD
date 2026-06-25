# Nyheter

## Description

Nyheter is a lightweight personal RSS reader. It fetches configured RSS/Atom feeds on demand, exposes them through a small JavaScript API and renders a simple browser frontend.

## Features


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

## Project Structure

- `src/server.js` - Express server and API routes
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
