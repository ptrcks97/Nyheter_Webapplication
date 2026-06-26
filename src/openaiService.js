const categorizePrompt = `
Du kategorisierst Nachrichtenartikel anhand von Titel und Beschreibung.
Erstelle 1 bis 3 Tags.
Regeln:
- Verwende ausschliesslich Tags aus der erlaubten Tag-Liste.
- Gib exakt den displayName des Tags zurueck.
- Erfinde keine neuen Tags.
- Verwende keine Tags mit parent_slug.
- Keine Satzzeichen, Hashtags oder Erklaerungen.
- Antworte ausschliesslich im geforderten JSON-Format.
`.trim();

const childCategorizePrompt = `
Du verfeinerst eine vorhandene Artikel-Kategorisierung.
Fuer jeden angegebenen Parent waehle bis zu 3 passende Child-Tags.
Regeln:
- Verwende ausschliesslich Child-Tags aus der erlaubten Liste.
- Gib die slug-Werte der Child-Tags zurueck.
- Ordne jeden Child-Tag dem richtigen parentSlug zu.
- Erfinde keine neuen Tags.
- Keine Erklaerungen.
- Antworte ausschliesslich im geforderten JSON-Format.
`.trim();

export async function categorizeArticle({ title, description, allowedTags }) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  if (!Array.isArray(allowedTags) || allowedTags.length === 0) {
    throw new Error("No allowed tags configured.");
  }

  const allowedDisplayNames = allowedTags.map((tag) => tag.displayName);

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content: categorizePrompt
        },
        {
          role: "user",
          content: [
            "Erlaubte Tags:",
            allowedDisplayNames.map((tag) => `- ${tag}`).join("\n"),
            "",
            "Titel:",
            title || "",
            "",
            "Beschreibung:",
            description || ""
          ].join("\n")
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "article_tags",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              tags: {
                type: "array",
                minItems: 1,
                maxItems: 3,
                items: {
                  type: "string"
                }
              }
            },
            required: ["tags"]
          }
        }
      }
    })
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = body.error?.message ?? `OpenAI request failed with ${response.status}`;
    throw new Error(message);
  }

  const outputText = body.output_text ?? body.output?.[0]?.content?.[0]?.text ?? "";
  const parsed = JSON.parse(outputText);
  const rootTags = normalizeTags(parsed.tags, allowedDisplayNames);
  const selectedRootTags = rootTags
    .map((tagName) => allowedTags.find((tag) => tag.displayName === tagName))
    .filter(Boolean);

  return {
    tags: rootTags,
    rootTags: selectedRootTags
  };
}

function normalizeTags(tags, allowedTags) {
  const allowedTagSet = new Set(allowedTags);

  return [...new Set((Array.isArray(tags) ? tags : [])
    .map((tag) => String(tag).trim())
    .filter((tag) => allowedTagSet.has(tag)))]
    .slice(0, 3);
}

export async function categorizeChildTags({ title, description, selectedRootTags, allowedChildTags }) {
  if (selectedRootTags.length === 0 || allowedChildTags.length === 0) {
    return [];
  }

  const parentSlugs = new Set(selectedRootTags.map((tag) => tag.slug));
  const childTagsBySlug = new Map(
    allowedChildTags
      .filter((tag) => parentSlugs.has(tag.parentSlug))
      .map((tag) => [tag.slug, tag])
  );

  if (childTagsBySlug.size === 0) {
    return [];
  }

  const allowedList = [...childTagsBySlug.values()]
    .map((tag) => `- parentSlug: ${tag.parentSlug}; slug: ${tag.slug}; displayName: ${tag.displayName}`)
    .join("\n");

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content: childCategorizePrompt
        },
        {
          role: "user",
          content: [
            "Gefundene Parent-Tags:",
            selectedRootTags.map((tag) => `- ${tag.slug}`).join("\n"),
            "",
            "Erlaubte Child-Tags:",
            allowedList,
            "",
            "Titel:",
            title || "",
            "",
            "Beschreibung:",
            description || ""
          ].join("\n")
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "article_child_tags",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              childTags: {
                type: "array",
                items: {
                  type: "object",
                  additionalProperties: false,
                  properties: {
                    parentSlug: {
                      type: "string"
                    },
                    tags: {
                      type: "array",
                      maxItems: 3,
                      items: {
                        type: "string"
                      }
                    }
                  },
                  required: ["parentSlug", "tags"]
                }
              }
            },
            required: ["childTags"]
          }
        }
      }
    })
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = body.error?.message ?? `OpenAI request failed with ${response.status}`;
    throw new Error(message);
  }

  const outputText = body.output_text ?? body.output?.[0]?.content?.[0]?.text ?? "";
  const parsed = JSON.parse(outputText);

  return normalizeChildTags(parsed.childTags, selectedRootTags, childTagsBySlug);
}

function normalizeChildTags(childTagGroups, selectedRootTags, childTagsBySlug) {
  const parentSlugs = new Set(selectedRootTags.map((tag) => tag.slug));

  return (Array.isArray(childTagGroups) ? childTagGroups : [])
    .filter((group) => parentSlugs.has(group?.parentSlug))
    .map((group) => ({
      parentSlug: group.parentSlug,
      parentName: selectedRootTags.find((tag) => tag.slug === group.parentSlug)?.displayName ?? group.parentSlug,
      tags: [...new Set((Array.isArray(group.tags) ? group.tags : [])
        .map((slug) => childTagsBySlug.get(String(slug).trim()))
        .filter((tag) => tag?.parentSlug === group.parentSlug))]
        .slice(0, 3)
    }))
    .filter((group) => group.tags.length > 0);
}
