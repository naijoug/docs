import type { App } from "vuepress/core";
import { buildPracticeData, collectMarkdownFiles } from "../../shared/build/content-data";

export async function preparePractice(app: App) {
  const files = collectMarkdownFiles(app.dir.source());
  const bank = buildPracticeData(
    files,
    { base: app.options.base, urlStyle: "html" },
    (headingRaw) => {
      const m = headingRaw.match(/^(\d+)(.*)$/);
      if (!m) return headingRaw;
      return "_" + m[1] + (m[2].includes("✅") ? "-✅" : "");
    },
  );
  await app.writeTemp("practice.json", JSON.stringify(bank));
}
