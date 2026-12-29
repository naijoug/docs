import { defineClientConfig } from "vuepress/client";
import ReadingActions from "./components/ReadingActions.vue";
import { defineSearchConfig } from "@vuepress/plugin-slimsearch/client";

// Slimsearch separates Chinese query terms with spaces after segmentation.
const normalize = (text: string) => text.replace(/\s+/g, "").toLowerCase();

defineSearchConfig({
  resultsFilter(results, query) {
    const term = normalize(query);
    if (!term) return results;

    // Keep the worker's relative order within each group.
    const titles = [], headings = [], partialTitles = [], others = [];
    for (const page of results) {
      const title = normalize(page.title);
      const heading = page.contents.findIndex((item) => {
        if (item.type !== "heading") return false;
        const words = item.display[0] ?? [];
        const text = words.map((word) => typeof word === "string" ? word : word[1]).join("");
        return normalize(text) === term;
      });

      if (title === term) titles.push(page);
      else if (heading >= 0) {
        const contents = [...page.contents];
        contents.unshift(...contents.splice(heading, 1));
        headings.push({ ...page, contents });
      } else if (title.includes(term)) partialTitles.push(page);
      else others.push(page);
    }
    return [...titles, ...headings, ...partialTitles, ...others];
  },
});

export default defineClientConfig({
  enhance({ app }) {
    app.component("ReadingActions", ReadingActions);
  },
});
