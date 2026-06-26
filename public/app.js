const newsList = document.querySelector("#newsList");
const sourceFilter = document.querySelector("#sourceFilter");
const refreshButton = document.querySelector("#refreshButton");
const statusElement = document.querySelector("#status");
const errorList = document.querySelector("#errorList");
const newsView = document.querySelector("#newsView");
const databaseView = document.querySelector("#databaseView");
const newsViewButton = document.querySelector("#newsViewButton");
const databaseViewButton = document.querySelector("#databaseViewButton");
const databaseStatus = document.querySelector("#databaseStatus");
const databaseSummary = document.querySelector("#databaseSummary");
const databaseTables = document.querySelector("#databaseTables");

let allItems = [];
let activeView = "news";
let databaseRefreshTimer = null;

refreshButton.addEventListener("click", refreshActiveView);
sourceFilter.addEventListener("change", renderNews);
newsViewButton.addEventListener("click", () => setActiveView("news"));
databaseViewButton.addEventListener("click", () => setActiveView("database"));

await loadFeeds();
await loadNews();

function setActiveView(view) {
  activeView = view;
  const showDatabase = view === "database";

  newsView.hidden = showDatabase;
  databaseView.hidden = !showDatabase;
  newsViewButton.classList.toggle("active", !showDatabase);
  databaseViewButton.classList.toggle("active", showDatabase);

  if (showDatabase) {
    loadDatabaseContent();
    startDatabaseRefresh();
    return;
  }

  stopDatabaseRefresh();
}

function refreshActiveView() {
  if (activeView === "database") {
    loadDatabaseContent();
    return;
  }

  loadNews();
}

function startDatabaseRefresh() {
  stopDatabaseRefresh();
  databaseRefreshTimer = window.setInterval(loadDatabaseContent, 5000);
}

function stopDatabaseRefresh() {
  if (databaseRefreshTimer) {
    window.clearInterval(databaseRefreshTimer);
    databaseRefreshTimer = null;
  }
}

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
  setStatus("Lade und kategorisiere Artikel...");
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
    const failedCategorization = data.autoCategorization?.failed ?? 0;
    setStatus(failedCategorization > 0
      ? `${allItems.length} Artikel geladen, ${failedCategorization} nicht kategorisiert`
      : `${allItems.length} Artikel geladen`);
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
  meta.className = "article-meta";

  const source = document.createElement("span");
  source.className = "source-badge";
  source.textContent = item.source;

  const date = document.createElement("time");
  date.dateTime = item.date || "";
  date.textContent = formatDate(item.date);

  meta.append(source, date);

  if (Number.isFinite(item.preferenceScore) && item.preferenceScore !== 0) {
    const score = document.createElement("span");
    score.className = `score-pill ${getScoreClass(item.preferenceScore)}`;
    score.textContent = `Score ${formatScore(item.preferenceScore)}`;
    meta.append(score);
  }

  const title = document.createElement("h2");
  const link = document.createElement("a");
  link.href = item.url;
  link.target = "_blank";
  link.rel = "noreferrer";
  link.textContent = item.title || "Ohne Titel";
  title.append(link);

  const description = document.createElement("p");
  description.className = "article-description";
  const descriptionText = item.description || item.params?.summary || "";
  description.textContent = descriptionText;

  const tagList = document.createElement("div");
  tagList.className = "tag-list";
  renderTags(tagList, item.classification?.tags ?? [], item.classification?.childTags ?? []);

  const actions = document.createElement("div");
  actions.className = "article-actions";

  const actionLabel = document.createElement("span");
  actionLabel.className = "action-label";
  actionLabel.textContent = "Relevant?";

  const likeButton = createIconButton("Like", "/icons/like.svg", () => saveFeedback(item, 1, likeButton, dislikeButton));
  const dislikeButton = createIconButton("Dislike", "/icons/dislike.svg", () => saveFeedback(item, -1, dislikeButton, likeButton));
  applyStoredFeedback(item, likeButton, dislikeButton);

  const footer = document.createElement("div");
  footer.className = "article-footer";
  footer.append(tagList, actions);

  actions.append(actionLabel, likeButton, dislikeButton);
  article.append(meta, title);
  if (descriptionText) {
    article.append(description);
  }
  article.append(footer);
  return article;
}

function createIconButton(label, iconPath, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "icon-button";
  button.title = label;
  button.setAttribute("aria-label", label);

  const icon = document.createElement("img");
  icon.src = iconPath;
  icon.alt = "";
  icon.setAttribute("aria-hidden", "true");

  button.append(icon);
  button.addEventListener("click", onClick);
  return button;
}

async function saveFeedback(item, value, activeButton, otherButton) {
  activeButton.disabled = true;
  otherButton.disabled = true;

  try {
    const response = await fetch("/api/feedback", {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify({
        url: item.url,
        value
      })
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || data.error || "Feedback konnte nicht gespeichert werden.");
    }

    activeButton.classList.add("selected");
    otherButton.classList.remove("selected");
    item.classification = item.classification ?? {};
    item.classification.feedbackValue = value;
    activeButton.disabled = true;
    otherButton.disabled = true;
    allItems = allItems.filter((article) => article.url !== item.url);
    renderNews();
    setStatus(`${allItems.length} Artikel geladen`);
    return;
  } catch (error) {
    setStatus(error.message);
  }

  activeButton.disabled = false;
  otherButton.disabled = false;
}

function applyStoredFeedback(item, likeButton, dislikeButton) {
  const feedbackValue = item.classification?.feedbackValue;
  if (![1, -1].includes(feedbackValue)) {
    return;
  }

  likeButton.disabled = true;
  dislikeButton.disabled = true;

  if (feedbackValue === 1) {
    likeButton.classList.add("selected");
    return;
  }

  dislikeButton.classList.add("selected");
}

function renderTags(container, tags, childTagGroups = []) {
  container.replaceChildren();

  for (const tag of tags) {
    const item = document.createElement("span");
    item.className = "tag";
    item.textContent = tag;
    container.append(item);
  }

  for (const group of childTagGroups) {
    for (const tag of group.tags ?? []) {
      const item = document.createElement("span");
      item.className = "tag child-tag";
      item.textContent = `${group.parentName}: ${tag.displayName}`;
      container.append(item);
    }
  }
}

async function loadDatabaseContent() {
  setDatabaseStatus("Lade Datenbank...");
  refreshButton.disabled = true;

  try {
    const response = await fetch("/api/database/content");
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || data.error || "Datenbank konnte nicht geladen werden.");
    }

    renderDatabaseContent(data);
    setDatabaseStatus(`Aktualisiert ${new Intl.DateTimeFormat("de-CH", {
      timeStyle: "medium"
    }).format(new Date())}`);
  } catch (error) {
    setDatabaseStatus(error.message);
  } finally {
    refreshButton.disabled = false;
  }
}

function renderDatabaseContent(data) {
  databaseSummary.replaceChildren(
    createSummaryItem("Tags", data.info?.tagCount ?? 0),
    createSummaryItem("Article References", data.info?.articleReferenceCount ?? 0),
    createSummaryItem("Article Tags", data.articleTags?.length ?? 0),
    createSummaryItem("Feedback", data.articleTagFeedback?.length ?? 0)
  );

  databaseTables.replaceChildren(
    createTableSection("Tags", data.tags ?? [], [
      ["id", "ID"],
      ["displayName", "Name"],
      ["slug", "Slug"],
      ["type", "Typ"],
      ["parentSlug", "Parent"],
      ["isActive", "Aktiv"]
    ]),
    createTableSection("Article References", data.articleReferences ?? [], [
      ["id", "ID"],
      ["originalUrl", "Original URL"],
      ["taxonomyVersion", "Taxonomy"],
      ["processedAt", "Processed At"]
    ]),
    createTableSection("Article Tags", data.articleTags ?? [], [
      ["id", "ID"],
      ["articleId", "Article ID"],
      ["tagId", "Tag ID"],
      ["tagName", "Tag"],
      ["confidence", "Confidence"],
      ["weight", "Weight"]
    ]),
    createTableSection("Article Tag Feedback", data.articleTagFeedback ?? [], [
      ["id", "ID"],
      ["articleId", "Article ID"],
      ["tagId", "Tag ID"],
      ["tagName", "Tag"],
      ["value", "Like/Dislike"],
      ["updatedAt", "Updated At"]
    ]),
    createTableSection("Tag Scores", data.tagScores ?? [], [
      ["tagId", "Tag ID"],
      ["displayName", "Tag"],
      ["slug", "Slug"],
      ["type", "Typ"],
      ["parentSlug", "Parent"],
      ["feedbackSum", "Summe"],
      ["score", "Score"]
    ])
  );
}

function createSummaryItem(label, value) {
  const item = document.createElement("article");
  item.className = "summary-item";

  const valueElement = document.createElement("strong");
  valueElement.textContent = value;

  const labelElement = document.createElement("span");
  labelElement.textContent = label;

  item.append(valueElement, labelElement);
  return item;
}

function createTableSection(title, rows, columns) {
  const section = document.createElement("section");
  section.className = "table-section";

  const heading = document.createElement("h2");
  heading.textContent = `${title} (${rows.length})`;

  const tableWrap = document.createElement("div");
  tableWrap.className = "table-wrap";

  const table = document.createElement("table");
  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");

  for (const [, label] of columns) {
    const th = document.createElement("th");
    th.textContent = label;
    headerRow.append(th);
  }

  thead.append(headerRow);
  table.append(thead);

  const tbody = document.createElement("tbody");

  if (rows.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = columns.length;
    cell.className = "table-empty";
    cell.textContent = "Keine Eintraege.";
    row.append(cell);
    tbody.append(row);
  }

  for (const item of rows) {
    const row = document.createElement("tr");

    for (const [key] of columns) {
      const cell = document.createElement("td");
      cell.textContent = formatCell(item[key]);
      row.append(cell);
    }

    tbody.append(row);
  }

  table.append(tbody);
  tableWrap.append(table);
  section.append(heading, tableWrap);
  return section;
}

function formatCell(value) {
  if (value == null) {
    return "";
  }

  if (typeof value === "boolean") {
    return value ? "Ja" : "Nein";
  }

  return String(value);
}

function setDatabaseStatus(message) {
  databaseStatus.textContent = message;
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

function formatScore(value) {
  return new Intl.NumberFormat("de-CH", {
    maximumFractionDigits: 2,
    signDisplay: "exceptZero"
  }).format(value);
}

function getScoreClass(value) {
  if (value > 0) {
    return "score-positive";
  }

  if (value < 0) {
    return "score-negative";
  }

  return "score-neutral";
}
