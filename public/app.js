const newsList = document.querySelector("#newsList");
const sourceFilter = document.querySelector("#sourceFilter");
const refreshButton = document.querySelector("#refreshButton");
const statusElement = document.querySelector("#status");
const errorList = document.querySelector("#errorList");

let allItems = [];

refreshButton.addEventListener("click", loadNews);
sourceFilter.addEventListener("change", renderNews);

await loadFeeds();
await loadNews();

async function loadFeeds() {
  const response = await fetch("/api/feeds");
  const { feeds } = await response.json();

  for (const feed of feeds) {
    const option = document.createElement("option");
    option.value = feed.name;
    option.textContent = feed.name;
    sourceFilter.append(option);
  }
}

async function loadNews() {
  setStatus("Lade Feeds...");
  refreshButton.disabled = true;
  errorList.hidden = true;
  errorList.replaceChildren();

  try {
    const response = await fetch("/api/news");
    if (!response.ok) {
      throw new Error("Feeds konnten nicht geladen werden.");
    }

    const data = await response.json();
    allItems = data.items ?? [];
    renderErrors(data.errors ?? []);
    renderNews();
    setStatus(`${allItems.length} Artikel geladen`);
  } catch (error) {
    allItems = [];
    renderNews();
    setStatus(error.message);
  } finally {
    refreshButton.disabled = false;
  }
}

function renderNews() {
  const selectedSource = sourceFilter.value;
  const items = selectedSource === "all"
    ? allItems
    : allItems.filter((item) => item.source === selectedSource);

  newsList.replaceChildren();

  if (items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "Keine Artikel gefunden.";
    newsList.append(empty);
    return;
  }

  for (const item of items) {
    newsList.append(createArticle(item));
  }
}

function createArticle(item) {
  const article = document.createElement("article");
  article.className = "news-card";

  const meta = document.createElement("div");
  meta.className = "meta";
  meta.textContent = `${item.source} · ${formatDate(item.date)}`;

  const title = document.createElement("h2");
  const link = document.createElement("a");
  link.href = item.url;
  link.target = "_blank";
  link.rel = "noreferrer";
  link.textContent = item.title || "Ohne Titel";
  title.append(link);

  const description = document.createElement("p");
  description.textContent = item.description || item.params?.summary || "";

  article.append(meta, title, description);
  return article;
}

function renderErrors(errors) {
  if (errors.length === 0) {
    return;
  }

  errorList.hidden = false;
  for (const error of errors) {
    const item = document.createElement("p");
    item.textContent = `${error.feed}: ${error.message}`;
    errorList.append(item);
  }
}

function setStatus(message) {
  statusElement.textContent = message;
}

function formatDate(value) {
  if (!value) {
    return "kein Datum";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("de-CH", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}
