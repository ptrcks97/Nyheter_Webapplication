import { feeds } from "./feeds.js";

const defaultFieldMap = {
  title: ["title"],
  date: ["published", "updated", "pubDate"],
  description: ["description", "summary"],
  url: ["link", "id"]
};

export function listFeeds() {
  return feeds.map(({ id, name, type, url, limit }) => ({ id, name, type, url, limit }));
}

export async function fetchAllNews() {
  const results = await Promise.allSettled(feeds.map((feed) => fetchFeedItems(feed)));
  const items = [];
  const errors = [];

  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      items.push(...result.value);
      return;
    }

    errors.push({
      feed: feeds[index].id,
      message: result.reason?.message ?? "Unknown feed error"
    });
  });

  items.sort((a, b) => {
    const first = Date.parse(a.date ?? "") || 0;
    const second = Date.parse(b.date ?? "") || 0;
    return second - first;
  });

  return { items, errors };
}

async function fetchFeedItems(feed) {
  const response = await fetch(feed.url, {
    headers: {
      "user-agent": "nyheter-rss-reader/1.0"
    }
  });

  if (!response.ok) {
    throw new Error(`${feed.name} responded with ${response.status}`);
  }

  const xml = await readResponseText(response);
  return parseFeedItems(feed, xml);
}

export function parseFeedItems(feed, xml) {
  // Apply the source limit here so only the newest articles reach filtering,
  // persistence and the potentially billable classification workflow.
  const items = getEntries(xml)
    .map((entry) => normalizeEntry(feed, entry))
    .filter((item) => !isAdvertisement(item));

  items.sort((first, second) => {
    const firstDate = Date.parse(first.date ?? "") || 0;
    const secondDate = Date.parse(second.date ?? "") || 0;
    return secondDate - firstDate;
  });

  const limit = getFeedLimit(feed.limit);
  return limit === null ? items : items.slice(0, limit);
}

function getFeedLimit(value) {
  const limit = Number(value);
  return Number.isInteger(limit) && limit > 0 ? limit : null;
}

function getEntries(xml) {
  return [...extractElements(xml, "entry"), ...extractElements(xml, "item")]
    .map(parseEntry);
}

function normalizeEntry(feed, entry) {
  const fieldMap = { ...defaultFieldMap, ...feed.fieldMap };

  return {
    id: buildItemId(feed, entry),
    title: pickFirst(entry, fieldMap.title, ""),
    date: pickFirst(entry, fieldMap.date, null),
    description: stripHtml(pickFirst(entry, fieldMap.description, "")),
    url: resolveLink(pickFirst(entry, fieldMap.url, "")),
    source: feed.name,
    type: feed.type,
    params: {
      summary: stripHtml(readText(entry.summary)),
      author: readAuthor(entry.author),
      tags: readTags(entry.category)
    }
  };
}

function isAdvertisement(item) {
  return item.title.trim().toLowerCase().startsWith("anzeige:");
}

function buildItemId(feed, entry) {
  const url = resolveLink(pickFirst(entry, ["link", "id"], ""));
  const title = pickFirst(entry, ["title"], "");
  return `${feed.id}:${url || title}`;
}

function pickFirst(entry, names, fallback = null) {
  for (const name of names) {
    const value = readText(entry[name]);
    if (value) {
      return value;
    }
  }

  return fallback;
}

function resolveLink(value) {
  return readText(value);
}

function readText(value) {
  if (value == null) {
    return "";
  }

  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  if (Array.isArray(value)) {
    return readText(value[0]);
  }

  return value.href ?? value.text ?? value["#text"] ?? "";
}

function readAuthor(author) {
  if (!author) {
    return null;
  }

  if (Array.isArray(author)) {
    return author.map(readAuthor).filter(Boolean).join(", ");
  }

  return readText(author.name ?? author);
}

function readTags(category) {
  return asArray(category)
    .map((tag) => tag?.term ?? readText(tag))
    .filter(Boolean);
}

function stripHtml(value) {
  return readText(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function asArray(value) {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

function parseEntry(xml) {
  const entry = {};

  for (const tag of ["title", "published", "updated", "pubDate", "description", "summary", "id"]) {
    const value = extractFirstText(xml, tag);
    if (value) {
      entry[tag] = value;
    }
  }

  const links = extractLinks(xml);
  if (links.length > 0) {
    entry.link = links.find((link) => link.rel === "alternate")?.href ?? links[0].href;
  }

  const author = extractFirstElement(xml, "author");
  if (author) {
    entry.author = extractFirstText(author, "name") || stripHtml(author);
  }

  const categories = extractCategories(xml);
  if (categories.length > 0) {
    entry.category = categories;
  }

  return entry;
}

function extractElements(xml, tagName) {
  const pattern = new RegExp(`<(?:[\\w-]+:)?${tagName}\\b[^>]*>([\\s\\S]*?)<\\/(?:[\\w-]+:)?${tagName}>`, "gi");
  return [...xml.matchAll(pattern)].map((match) => match[1]);
}

function extractFirstElement(xml, tagName) {
  return extractElements(xml, tagName)[0] ?? "";
}

function extractFirstText(xml, tagName) {
  return decodeXml(stripCdata(extractFirstElement(xml, tagName))).trim();
}

function extractLinks(xml) {
  const pairedLinks = extractElements(xml, "link")
    .map((value) => ({ href: decodeXml(stripCdata(value)).trim() }))
    .filter((link) => link.href);

  const selfClosingPattern = /<(?:[\w-]+:)?link\b([^>]*)\/>/gi;
  const selfClosingLinks = [...xml.matchAll(selfClosingPattern)]
    .map((match) => parseAttributes(match[1]))
    .filter((link) => link.href);

  return [...selfClosingLinks, ...pairedLinks];
}

function extractCategories(xml) {
  const selfClosingPattern = /<(?:[\w-]+:)?category\b([^>]*)\/>/gi;
  const attributeCategories = [...xml.matchAll(selfClosingPattern)]
    .map((match) => parseAttributes(match[1]))
    .filter((category) => category.term);

  const textCategories = extractElements(xml, "category")
    .map((value) => ({ term: decodeXml(stripCdata(value)).trim() }))
    .filter((category) => category.term);

  return [...attributeCategories, ...textCategories];
}

function parseAttributes(attributeText) {
  const attributes = {};
  const pattern = /([\w:-]+)=["']([^"']*)["']/g;

  for (const match of attributeText.matchAll(pattern)) {
    attributes[match[1].split(":").pop()] = decodeXml(match[2]);
  }

  return attributes;
}

export async function readResponseText(response) {
  const bytes = new Uint8Array(await response.arrayBuffer());
  const declaredCharset = getHeaderCharset(response.headers.get("content-type"))
    ?? getXmlCharset(bytes);
  const charset = normalizeCharset(declaredCharset);

  return new TextDecoder(charset).decode(bytes);
}

function getHeaderCharset(contentType) {
  return contentType?.match(/charset=([^;]+)/i)?.[1]?.trim().replace(/^["']|["']$/g, "");
}

function getXmlCharset(bytes) {
  const preview = new TextDecoder("windows-1252").decode(bytes.slice(0, 256));
  return preview.match(/<\?xml[^>]*encoding=["']([^"']+)["']/i)?.[1];
}

function normalizeCharset(charset) {
  const normalized = charset?.toLowerCase().replace(/_/g, "-");

  if (["iso-8859-1", "latin1", "latin-1", "windows-1252", "cp1252"].includes(normalized)) {
    return "windows-1252";
  }

  return normalized || "utf-8";
}

function stripCdata(value) {
  return readText(value).replace(/<!\[CDATA\[([\s\S]*?)]]>/g, "$1");
}

function decodeXml(value) {
  return readText(value)
    .replace(/&#x([0-9a-f]+);/gi, (_match, codePoint) => (
      String.fromCodePoint(Number.parseInt(codePoint, 16))
    ))
    .replace(/&#(\d+);/g, (_match, codePoint) => (
      String.fromCodePoint(Number.parseInt(codePoint, 10))
    ))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}
