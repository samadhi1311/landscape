import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

const SECTION_ORDER = ["Docs", "Ingest", "Framework", "API", "Migration"] as const;

function sectionTitle(
  section: "introduction" | "getting-started" | "ingest" | "framework" | "api" | "migration",
): (typeof SECTION_ORDER)[number] {
  if (section === "introduction" || section === "getting-started") return "Docs";
  if (section === "ingest") return "Ingest";
  if (section === "framework") return "Framework";
  if (section === "api") return "API";
  return "Migration";
}

export const GET: APIRoute = async ({ site }) => {
  const origin = site ? site.origin.replace(/\/$/, "") : "";
  const href = (path: string): string => `${origin}${path}`;

  const docs = (await getCollection("docs")).sort((a, b) => a.data.order - b.data.order);
  const groups = new Map<(typeof SECTION_ORDER)[number], string[]>();
  for (const title of SECTION_ORDER) groups.set(title, []);

  for (const doc of docs) {
    const label = doc.data.verb ?? doc.data.title;
    groups.get(sectionTitle(doc.data.section))?.push(
      `- [${label}](${href(`/docs/${doc.id}`)}): ${doc.data.description}`,
    );
  }

  const lines = [
    "# Landscape",
    "",
    "> Analytics library you install in your app. `init()` starts autocapture. Custom `track()` is an optional plugin. Landscape POSTs `{ events, context? }` to your `endpoint`. It does not host a dashboard or ingestion service.",
    "",
    "Install `@hyperreal/landscape-core`. Core verbs: `init`, `identify`, `page`, `setUserProperties`, `setConsent`, `flush`, `reset`. Optional `@hyperreal/landscape-plugins-manual-tracking` adds `track`.",
    "",
  ];

  groups.get("Docs")?.unshift(
    `- [Home](${href("/")}): Product overview.`,
  );

  for (const title of SECTION_ORDER) {
    const items = groups.get(title);
    if (!items?.length) continue;
    lines.push(`## ${title}`, "", ...items, "");
  }

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
