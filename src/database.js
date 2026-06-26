import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const defaultDatabasePath = path.join(process.cwd(), "data", "articles.db");
const defaultSchemaPath = path.join(process.cwd(), "article_db.sql");

export function initializeDatabase() {
  const databasePath = process.env.DATABASE_PATH || defaultDatabasePath;
  const schemaPath = process.env.DATABASE_SCHEMA_PATH || defaultSchemaPath;

  mkdirSync(path.dirname(databasePath), { recursive: true });

  const databaseExists = existsSync(databasePath);
  const database = new DatabaseSync(databasePath);
  database.exec("PRAGMA foreign_keys = ON");

  // The SQL file seeds a new local database; later changes stay additive in
  // migrateDatabase so existing personal classifications are preserved.
  if (!databaseExists) {
    const schema = readFileSync(schemaPath, "utf8");
    database.exec(schema);
  }

  migrateDatabase(database);

  return database;
}

export function getDatabaseInfo(database) {
  const tagCount = database.prepare("SELECT COUNT(*) AS count FROM tags").get().count;
  const articleReferenceCount = database
    .prepare("SELECT COUNT(*) AS count FROM article_references")
    .get().count;

  return {
    path: process.env.DATABASE_PATH || defaultDatabasePath,
    tagCount,
    articleReferenceCount
  };
}

export function getRootTags(database) {
  return database
    .prepare(`
      SELECT id, slug, display_name AS displayName, type
      FROM tags
      WHERE parent_slug IS NULL
        AND is_active = 1
      ORDER BY display_name
    `)
    .all();
}

export function getChildTagsByParentSlugs(database, parentSlugs) {
  const slugs = [...new Set(parentSlugs.filter(Boolean))];
  if (slugs.length === 0) {
    return [];
  }

  const placeholders = slugs.map(() => "?").join(", ");

  return database
    .prepare(`
      SELECT
        id,
        slug,
        display_name AS displayName,
        type,
        parent_slug AS parentSlug
      FROM tags
      WHERE parent_slug IN (${placeholders})
        AND is_active = 1
      ORDER BY parent_slug, display_name
    `)
    .all(...slugs);
}

export function getDatabaseContent(database) {
  return {
    info: getDatabaseInfo(database),
    tags: database
      .prepare(`
        SELECT id, slug, display_name AS displayName, type, parent_slug AS parentSlug, is_active AS isActive
        FROM tags
        ORDER BY type, parent_slug IS NOT NULL, display_name
      `)
      .all(),
    articleReferences: database
      .prepare(`
        SELECT
          id,
          original_url AS originalUrl,
          taxonomy_version AS taxonomyVersion,
          processed_at AS processedAt
        FROM article_references
        ORDER BY id DESC
      `)
      .all(),
    articleTags: database
      .prepare(`
        SELECT
          article_tags.id,
          article_tags.article_id AS articleId,
          article_tags.tag_id AS tagId,
          tags.display_name AS tagName,
          article_tags.confidence,
          article_tags.weight
        FROM article_tags
        LEFT JOIN tags ON tags.id = article_tags.tag_id
        ORDER BY article_tags.id DESC
      `)
      .all(),
    articleTagFeedback: database
      .prepare(`
        SELECT
          article_tag_feedback.id,
          article_tag_feedback.article_id AS articleId,
          article_tag_feedback.tag_id AS tagId,
          tags.display_name AS tagName,
          article_tag_feedback.value,
          article_tag_feedback.updated_at AS updatedAt
        FROM article_tag_feedback
        LEFT JOIN tags ON tags.id = article_tag_feedback.tag_id
        ORDER BY article_tag_feedback.updated_at DESC
      `)
      .all(),
    tagScores: getTagScores(database)
  };
}

export function getClassificationsByOriginalUrls(database, urls) {
  const originalUrls = [...new Set(urls
    .map((url) => String(url ?? "").trim())
    .filter(Boolean))];

  if (originalUrls.length === 0) {
    return new Map();
  }

  const placeholders = originalUrls.map(() => "?").join(", ");
  const rows = database
    .prepare(`
      SELECT
        article_references.original_url AS originalUrl,
        tags.id,
        tags.slug,
        tags.display_name AS displayName,
        tags.type,
        tags.parent_slug AS parentSlug,
        article_tags.confidence,
        article_tags.weight,
        article_tag_feedback.value AS feedbackValue
      FROM article_references
      JOIN article_tags ON article_tags.article_id = article_references.id
      JOIN tags ON tags.id = article_tags.tag_id
      LEFT JOIN article_tag_feedback
        ON article_tag_feedback.article_id = article_tags.article_id
        AND article_tag_feedback.tag_id = article_tags.tag_id
      WHERE article_references.original_url IN (${placeholders})
        AND tags.is_active = 1
      ORDER BY article_tags.weight DESC, tags.display_name
    `)
    .all(...originalUrls);

  const classifications = new Map();

  for (const row of rows) {
    if (!classifications.has(row.originalUrl)) {
      classifications.set(row.originalUrl, {
        tags: [],
        rootTags: [],
        childTags: [],
        feedbackValue: row.feedbackValue ?? null
      });
    }

    const classification = classifications.get(row.originalUrl);
    if (classification.feedbackValue == null && row.feedbackValue != null) {
      classification.feedbackValue = row.feedbackValue;
    }

    const tag = {
      id: row.id,
      slug: row.slug,
      displayName: row.displayName,
      type: row.type,
      parentSlug: row.parentSlug,
      confidence: row.confidence,
      weight: row.weight,
      feedbackValue: row.feedbackValue
    };

    if (!row.parentSlug) {
      classification.rootTags.push(tag);
      classification.tags.push(row.displayName);
      continue;
    }

    let group = classification.childTags.find((item) => item.parentSlug === row.parentSlug);
    if (!group) {
      group = {
        parentSlug: row.parentSlug,
        parentName: getParentDisplayName(rows, row.parentSlug),
        tags: []
      };
      classification.childTags.push(group);
    }

    group.tags.push(tag);
  }

  return classifications;
}

export function getRatedOriginalUrls(database, urls) {
  const originalUrls = [...new Set(urls
    .map((url) => String(url ?? "").trim())
    .filter(Boolean))];

  if (originalUrls.length === 0) {
    return new Set();
  }

  const placeholders = originalUrls.map(() => "?").join(", ");

  return new Set(database
    .prepare(`
      SELECT DISTINCT article_references.original_url AS originalUrl
      FROM article_references
      JOIN article_tag_feedback ON article_tag_feedback.article_id = article_references.id
      WHERE article_references.original_url IN (${placeholders})
    `)
    .all(...originalUrls)
    .map((row) => row.originalUrl));
}

export function upsertArticleReference(database, originalUrl) {
  const url = String(originalUrl ?? "").trim();
  if (!url) {
    return null;
  }

  database
    .prepare(`
      INSERT INTO article_references (original_url, processed_at)
      VALUES (?, CURRENT_TIMESTAMP)
      ON CONFLICT(original_url) DO UPDATE SET
        processed_at = excluded.processed_at
    `)
    .run(url);

  return database
    .prepare("SELECT id, original_url AS originalUrl FROM article_references WHERE original_url = ?")
    .get(url);
}

export function saveArticleTags(database, articleId, tags) {
  if (!articleId || !Array.isArray(tags) || tags.length === 0) {
    return;
  }

  const statement = database.prepare(`
    INSERT INTO article_tags (article_id, tag_id, confidence, weight)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(article_id, tag_id) DO UPDATE SET
      confidence = excluded.confidence,
      weight = excluded.weight
  `);

  for (const tag of tags) {
    if (tag?.id) {
      statement.run(articleId, tag.id, tag.confidence ?? 1, tag.weight ?? 1);
    }
  }
}

export function validateClassificationResult(database, classification) {
  const rootTags = validateRootTags(database, classification.rootTags ?? []);
  const childTags = validateChildTagGroups(database, classification.childTags ?? [], rootTags);

  return {
    tags: rootTags.map((tag) => tag.displayName),
    rootTags,
    childTags
  };
}

export function saveValidatedClassification(database, articleReference, classification) {
  if (!articleReference?.id) {
    return {
      savedTags: 0
    };
  }

  const tagsToSave = [
    ...classification.rootTags.map((tag) => ({ ...tag, confidence: 1, weight: 1 })),
    ...classification.childTags.flatMap((group) => (
      group.tags.map((tag) => ({ ...tag, confidence: 0.9, weight: 0.25 }))
    ))
  ];

  saveArticleTags(database, articleReference.id, tagsToSave);

  return {
    savedTags: tagsToSave.length
  };
}

export function saveArticleFeedback(database, originalUrl, value) {
  const feedbackValue = Number(value);
  if (![1, -1].includes(feedbackValue)) {
    throw new Error("Feedback value must be 1 or -1.");
  }

  const articleReference = database
    .prepare("SELECT id, original_url AS originalUrl FROM article_references WHERE original_url = ?")
    .get(String(originalUrl ?? "").trim());

  if (!articleReference) {
    throw new Error("Article is not classified yet.");
  }

  const articleTags = database
    .prepare("SELECT tag_id AS tagId FROM article_tags WHERE article_id = ?")
    .all(articleReference.id);

  if (articleTags.length === 0) {
    throw new Error("Article has no tags to rate.");
  }

  const statement = database.prepare(`
    INSERT INTO article_tag_feedback (article_id, tag_id, value, updated_at)
    VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(article_id, tag_id) DO UPDATE SET
      value = excluded.value,
      updated_at = excluded.updated_at
  `);

  for (const tag of articleTags) {
    statement.run(articleReference.id, tag.tagId, feedbackValue);
  }

  return {
    articleReference,
    value: feedbackValue,
    affectedTags: articleTags.length,
    tagScores: getTagScores(database)
  };
}

export function getTagScores(database) {
  return database
    .prepare(`
      SELECT
        tags.id AS tagId,
        tags.slug,
        tags.display_name AS displayName,
        tags.type,
        tags.parent_slug AS parentSlug,
        COALESCE(SUM(article_tag_feedback.value), 0) AS feedbackSum,
        COALESCE(SUM(article_tags.weight * article_tag_feedback.value), 0) AS score
      FROM tags
      JOIN article_tags ON article_tags.tag_id = tags.id
      JOIN article_tag_feedback
        ON article_tag_feedback.article_id = article_tags.article_id
        AND article_tag_feedback.tag_id = article_tags.tag_id
      GROUP BY tags.id
      ORDER BY score DESC, tags.display_name
    `)
    .all();
}

function validateRootTags(database, rootTags) {
  const uniqueSlugs = [...new Set(rootTags
    .map((tag) => tag?.slug)
    .filter(Boolean))]
    .slice(0, 3);

  if (uniqueSlugs.length === 0) {
    return [];
  }

  const placeholders = uniqueSlugs.map(() => "?").join(", ");

  return database
    .prepare(`
      SELECT id, slug, display_name AS displayName, type
      FROM tags
      WHERE slug IN (${placeholders})
        AND parent_slug IS NULL
        AND is_active = 1
      ORDER BY display_name
    `)
    .all(...uniqueSlugs);
}

function getParentDisplayName(rows, parentSlug) {
  return rows.find((row) => row.slug === parentSlug)?.displayName ?? parentSlug;
}

function validateChildTagGroups(database, childTagGroups, rootTags) {
  const rootSlugSet = new Set(rootTags.map((tag) => tag.slug));
  const requestedPairs = [];

  for (const group of childTagGroups) {
    if (!rootSlugSet.has(group?.parentSlug)) {
      continue;
    }

    const tagSlugs = [...new Set((group.tags ?? [])
      .map((tag) => tag?.slug)
      .filter(Boolean))]
      .slice(0, 3);

    for (const slug of tagSlugs) {
      requestedPairs.push({ parentSlug: group.parentSlug, slug });
    }
  }

  if (requestedPairs.length === 0) {
    return [];
  }

  const clauses = requestedPairs.map(() => "(slug = ? AND parent_slug = ?)").join(" OR ");
  const parameters = requestedPairs.flatMap((pair) => [pair.slug, pair.parentSlug]);
  const validChildTags = database
    .prepare(`
      SELECT
        id,
        slug,
        display_name AS displayName,
        type,
        parent_slug AS parentSlug
      FROM tags
      WHERE is_active = 1
        AND (${clauses})
      ORDER BY parent_slug, display_name
    `)
    .all(...parameters);

  return rootTags
    .map((rootTag) => ({
      parentSlug: rootTag.slug,
      parentName: rootTag.displayName,
      tags: validChildTags
        .filter((tag) => tag.parentSlug === rootTag.slug)
        .slice(0, 3)
    }))
    .filter((group) => group.tags.length > 0);
}

function migrateDatabase(database) {
  const articleReferenceColumns = database
    .prepare("PRAGMA table_info(article_references)")
    .all()
    .map((column) => column.name);

  if (!articleReferenceColumns.includes("original_url")) {
    database.exec("ALTER TABLE article_references ADD COLUMN original_url TEXT");
  }

  const originalUrlIndex = database
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'index' AND name = 'idx_article_references_original_url'")
    .get();

  if (originalUrlIndex?.sql?.includes(" WHERE ")) {
    database.exec("DROP INDEX idx_article_references_original_url");
  }

  database.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_article_references_original_url
    ON article_references(original_url)
  `);

  const articleTagColumns = database
    .prepare("PRAGMA table_info(article_tags)")
    .all()
    .map((column) => column.name);

  if (!articleTagColumns.includes("weight")) {
    database.exec("ALTER TABLE article_tags ADD COLUMN weight REAL NOT NULL DEFAULT 1");
  }

  database.exec(`
    CREATE TABLE IF NOT EXISTS article_tag_feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      article_id INTEGER NOT NULL,
      tag_id INTEGER NOT NULL,
      value INTEGER NOT NULL CHECK (value IN (-1, 1)),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(article_id, tag_id)
    )
  `);
}
