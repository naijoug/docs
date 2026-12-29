import type { App, Page } from "vuepress/core";
import { execFileSync } from "node:child_process";
import { dirname, resolve, posix } from "node:path";
import { paths } from "./components/lessons.js";

function article(page: Page) {
  const name = page.filePathRelative;
  return (
    !!name &&
    name.includes("/") &&
    !name.endsWith("README.md") &&
    !name.split("/").some((s) => s.startsWith(".") || s === "template")
  );
}

export function learningPages(page: Page) {
  if (article(page) && page.sfcBlocks.template) {
    page.sfcBlocks.template.contentStripped += "\n<ReadingActions />\n";
  }
}

function plain(html: string) {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

// Keep only published prose. Exclude code, styles and scripts from the answer index.
function passages(page: Page) {
  const body = page.contentRendered.replace(/<(pre|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  const rows = [];
  let anchor = "",
    heading = "";
  for (const m of body.matchAll(/<(h[2-4]|p|li)\b([^>]*)>([\s\S]*?)<\/\1>/g)) {
    const text = plain(m[3]);
    if (m[1].startsWith("h")) {
      heading = text.replace(/^#\s*/, "");
      anchor = m[2].match(/\bid="([^"]+)"/)?.[1] || "";
    } else if (text.length >= 22 && !/^https?:|^\/\/ #|^@tab |^本页用于/.test(text)) {
      rows.push({ heading, anchor, text: text.length > 550 ? text.slice(0, 550) + "…" : text });
    }
  }
  return rows;
}

export async function prepareLearning(app: App) {
  const pages = app.pages.filter((p) => p.filePathRelative && p.filePathRelative.endsWith(".md"));
  const byName = new Map(pages.map((p) => [p.filePathRelative!, p]));
  const articles = pages.filter(article);
  const known = new Set(articles.map((p) => p.path));
  const map = paths.flatMap((track) => track.items);
  for (const item of map) {
    if (!known.has(item.path)) throw new Error("Broken lesson path " + item.path);
  }
  const index = articles
    .map((p) => {
      const related = new Set<string>();
      for (const link of p.content.matchAll(/\]\(([^)#\s]+\.md)(?:#[^)]*)?\)/g)) {
        const target = byName.get(posix.join(posix.dirname(p.filePathRelative!), link[1]));
        if (target && target.path !== p.path && known.has(target.path)) related.add(target.path);
      }
      return { path: p.path, title: p.title, related: [...related].slice(0, 3) };
    })
    .sort((a, b) => a.path.localeCompare(b.path, "en"));
  const root = dirname(app.dir.source());
  const inventory = JSON.parse(
    execFileSync("python3", ["-B", resolve(root, "scripts/check-content-health.py"), "--json"], {
      cwd: root,
      encoding: "utf8",
    }),
  );
  const issues = inventory.map(
    (row: { path: string; line: number; scope: string; rule: string }) => {
      const page = byName.get(row.path);
      return { ...row, url: page?.path, title: page?.title || row.path };
    },
  );
  const knowledge = articles
    .filter((p) => !p.path.startsWith("/awesome/") && !p.path.startsWith("/digest/"))
    .map((p) => ({ path: p.path, title: p.title, passages: passages(p) }))
    .filter((p) => p.passages.length);
  await Promise.all([
    app.writeTemp("reading.json", JSON.stringify(index)),
    app.writeTemp("knowledge.json", JSON.stringify(knowledge)),
    app.writeTemp(
      "health.json",
      JSON.stringify({ issues, articles: articles.length, pages: pages.length }),
    ),
  ]);
}
