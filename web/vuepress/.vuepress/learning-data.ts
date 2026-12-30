import type { App, Page } from "vuepress/core";
import { dirname } from "node:path";
import {
  buildHealthReport,
  buildReadingIndex,
  collectMarkdownFiles,
  extractPassagesFromHtml,
  isPublishedArticle,
} from "../../shared/build/content-data";

export function learningPages(page: Page) {
  if (page.filePathRelative && isPublishedArticle(page.filePathRelative) && page.sfcBlocks.template) {
    page.sfcBlocks.template.contentStripped += "\n<ReadingActions />\n";
  }
}

export async function prepareLearning(app: App) {
  const docsDir = app.dir.source();
  const repoRoot = dirname(docsDir);
  const files = collectMarkdownFiles(docsDir);
  const index = buildReadingIndex(files);
  const health = buildHealthReport(files, repoRoot);

  const knowledge = app.pages
    .filter((p) => p.filePathRelative && isPublishedArticle(p.filePathRelative))
    .filter((p) => !p.path.startsWith("/awesome/") && !p.path.startsWith("/digest/"))
    .map((p) => ({
      path: p.path,
      title: p.title,
      passages: extractPassagesFromHtml(p.contentRendered),
    }))
    .filter((p) => p.passages.length);

  await Promise.all([
    app.writeTemp("reading.json", JSON.stringify(index)),
    app.writeTemp("knowledge.json", JSON.stringify(knowledge)),
    app.writeTemp("health.json", JSON.stringify(health)),
  ]);
}
