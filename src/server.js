import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  getChildTagsByParentSlugs,
  getClassificationsByOriginalUrls,
  getDatabaseContent,
  getDatabaseInfo,
  getRatedOriginalUrls,
  getRootTags,
  getTagScores,
  initializeDatabase,
  saveArticleFeedback,
  saveValidatedClassification,
  upsertArticleReference,
  validateClassificationResult
} from "./database.js";
import { loadEnv } from "./env.js";
import { categorizeArticle, categorizeChildTags } from "./openaiService.js";
import { fetchAllNews, listFeeds } from "./rssService.js";

loadEnv();
const database = initializeDatabase();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, "..", "public");
const port = Number(process.env.PORT) || 3000;
const timeZone = process.env.TIME_ZONE || "Europe/Zurich";

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml"
};

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", `http://${request.headers.host}`);

  try {
    if (url.pathname === "/api/feeds") {
      sendJson(response, 200, { feeds: listFeeds() });
      return;
    }

    if (url.pathname === "/api/news") {
      const news = await fetchAllNews();
      const todayItems = news.items.filter(isFromToday);
      const ratedUrls = getRatedOriginalUrls(
        database,
        todayItems.map((item) => item.url)
      );
      const visibleItems = todayItems.filter((item) => !ratedUrls.has(item.url));
      const classifications = getClassificationsByOriginalUrls(
        database,
        visibleItems.map((item) => item.url)
      );
      const categorizationErrors = [];

      for (const item of visibleItems) {
        if (classifications.has(item.url)) {
          continue;
        }

        try {
          const classification = await categorizeAndSaveArticle(item);
          if (classification) {
            classifications.set(item.url, classification);
          }
        } catch (error) {
          categorizationErrors.push({
            url: item.url,
            message: error.message
          });
        }
      }

      const tagScoreMap = new Map(getTagScoresForRanking().map((tag) => [tag.tagId, tag.score]));
      const rankedItems = visibleItems
        .map((item) => ({
          ...item,
          classification: classifications.get(item.url) ?? null
        }))
        .map((item) => ({
          ...item,
          preferenceScore: calculatePreferenceScore(item.classification, tagScoreMap)
        }))
        .sort((first, second) => (
          second.preferenceScore - first.preferenceScore
          || (Date.parse(second.date ?? "") || 0) - (Date.parse(first.date ?? "") || 0)
        ));

      sendJson(response, 200, {
        ...news,
        items: rankedItems,
        filtered: {
          olderThanToday: news.items.length - todayItems.length,
          rated: todayItems.length - visibleItems.length
        },
        autoCategorization: {
          attempted: visibleItems.length,
          failed: categorizationErrors.length,
          errors: categorizationErrors
        }
      });
      return;
    }

    if (url.pathname === "/api/database") {
      sendJson(response, 200, getDatabaseInfo(database));
      return;
    }

    if (url.pathname === "/api/database/content") {
      sendJson(response, 200, getDatabaseContent(database));
      return;
    }

    if (url.pathname === "/api/categorize" && request.method === "POST") {
      const payload = await readJsonBody(request);
      const title = String(payload.title ?? "").trim();
      const description = String(payload.description ?? "").trim();
      const originalUrl = String(payload.url ?? "").trim();

      if (!title && !description) {
        sendJson(response, 400, { error: "Title or description is required." });
        return;
      }

      const rootTags = getRootTags(database);
      const categoryResult = await categorizeArticle({
        title,
        description,
        allowedTags: rootTags
      });
      const allowedChildTags = getChildTagsByParentSlugs(
        database,
        categoryResult.rootTags.map((tag) => tag.slug)
      );
      const childTags = await categorizeChildTags({
        title,
        description,
        selectedRootTags: categoryResult.rootTags,
        allowedChildTags
      });
      const articleReference = upsertArticleReference(database, originalUrl);
      const validatedClassification = validateClassificationResult(database, {
        rootTags: categoryResult.rootTags,
        childTags
      });
      const persistence = saveValidatedClassification(
        database,
        articleReference,
        validatedClassification
      );

      sendJson(response, 200, {
        ...validatedClassification,
        articleReference,
        persistence
      });
      return;
    }

    if (url.pathname === "/api/feedback" && request.method === "POST") {
      const payload = await readJsonBody(request);
      const originalUrl = String(payload.url ?? "").trim();
      const value = Number(payload.value);

      if (!originalUrl) {
        sendJson(response, 400, { error: "Article URL is required." });
        return;
      }

      sendJson(response, 200, saveArticleFeedback(database, originalUrl, value));
      return;
    }

    await serveStatic(url.pathname, response);
  } catch (error) {
    console.error(error);
    sendJson(response, 500, {
      error: "Could not handle request",
      message: error.message
    });
  }
});

server.listen(port, () => {
  console.log(`Nyheter is running at http://localhost:${port}`);
});

async function categorizeAndSaveArticle(item) {
  const title = String(item.title ?? "").trim();
  const description = String(item.description || item.params?.summary || "").trim();

  if (!title && !description) {
    return null;
  }

  const rootTags = getRootTags(database);
  const categoryResult = await categorizeArticle({
    title,
    description,
    allowedTags: rootTags
  });
  const allowedChildTags = getChildTagsByParentSlugs(
    database,
    categoryResult.rootTags.map((tag) => tag.slug)
  );
  const childTags = await categorizeChildTags({
    title,
    description,
    selectedRootTags: categoryResult.rootTags,
    allowedChildTags
  });
  const articleReference = upsertArticleReference(database, item.url);
  const validatedClassification = validateClassificationResult(database, {
    rootTags: categoryResult.rootTags,
    childTags
  });

  saveValidatedClassification(database, articleReference, validatedClassification);

  return {
    ...validatedClassification,
    feedbackValue: null
  };
}

function getTagScoresForRanking() {
  return getTagScores(database);
}

function calculatePreferenceScore(classification, tagScoreMap) {
  if (!classification) {
    return 0;
  }

  const rootScore = (classification.rootTags ?? [])
    .reduce((score, tag) => score + ((tag.weight ?? 1) * (tagScoreMap.get(tag.id) ?? 0)), 0);
  const childScore = (classification.childTags ?? [])
    .flatMap((group) => group.tags ?? [])
    .reduce((score, tag) => score + ((tag.weight ?? 0.25) * (tagScoreMap.get(tag.id) ?? 0)), 0);

  return rootScore + childScore;
}

async function serveStatic(pathname, response) {
  const safePath = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.normalize(path.join(publicDir, safePath));

  if (!filePath.startsWith(publicDir)) {
    sendText(response, 403, "Forbidden");
    return;
  }

  try {
    const fileStat = await stat(filePath);
    if (!fileStat.isFile()) {
      sendText(response, 404, "Not found");
      return;
    }
  } catch {
    sendText(response, 404, "Not found");
    return;
  }

  const extension = path.extname(filePath);
  response.writeHead(200, {
    "content-type": contentTypes[extension] ?? "application/octet-stream"
  });
  createReadStream(filePath).pipe(response);
}

function isFromToday(item) {
  if (!item.date) {
    return false;
  }

  const itemDate = new Date(item.date);
  if (Number.isNaN(itemDate.getTime())) {
    return false;
  }

  return getDateKey(itemDate) === getDateKey(new Date());
}

function getDateKey(date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(date);
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8"
  });
  response.end(JSON.stringify(payload));
}

function sendText(response, statusCode, message) {
  response.writeHead(statusCode, {
    "content-type": "text/plain; charset=utf-8"
  });
  response.end(message);
}

async function readJsonBody(request) {
  const chunks = [];

  for await (const chunk of request) {
    chunks.push(chunk);
  }

  const rawBody = Buffer.concat(chunks).toString("utf8");
  if (!rawBody) {
    return {};
  }

  return JSON.parse(rawBody);
}
