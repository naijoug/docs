import { defineComponent, h } from "vue";
import { defineClientConfig, usePageData, withBase } from "vuepress/client";
import { defineSearchConfig } from "@vuepress/plugin-slimsearch/client";
import reading from "@temp/reading.json";
import practice from "@temp/practice.json";
import health from "@temp/health.json";
import AlgorithmLab from "../../shared/components/AlgorithmLab.vue";
import BinarySearchDemo from "../../shared/components/BinarySearchDemo.vue";
import LearningCenter from "../../shared/components/LearningCenter.vue";
import PracticeDeck from "../../shared/components/PracticeDeck.vue";
import ReadingActions from "../../shared/components/ReadingActions.vue";
import RendererSwitcher from "../../shared/components/RendererSwitcher.vue";
import { setDocsRuntime } from "../../shared/components/runtime";
import type { Knowledge } from "../../shared/components/learning";

// Slimsearch separates Chinese query terms with spaces after segmentation.
const normalize = (text: string) => text.replace(/\s+/g, "").toLowerCase();

defineSearchConfig({
  resultsFilter(results, query) {
    const term = normalize(query);
    if (!term) return results;

    // Keep the worker's relative order within each group.
    const titles = [],
      headings = [],
      partialTitles = [],
      others = [];
    for (const page of results) {
      const title = normalize(page.title);
      const heading = page.contents.findIndex((item) => {
        if (item.type !== "heading") return false;
        const words = item.display[0] ?? [];
        const text = words.map((word) => (typeof word === "string" ? word : word[1])).join("");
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

setDocsRuntime({
  renderer: "vuepress",
  base: "/docs/vuepress/",
  urlStyle: "html",
  reading,
  practice,
  health,
  async loadKnowledge(): Promise<Knowledge[]> {
    if (import.meta.env.DEV) {
      return (await import("@temp/knowledge.json")).default;
    }
    const response = await fetch(withBase("/knowledge.json"), { cache: "no-cache" });
    if (!response.ok) throw new Error("Index unavailable");
    return (await response.json()) as Knowledge[];
  },
});

const VuePressReadingActions = defineComponent({
  name: "VuePressReadingActions",
  setup() {
    const page = usePageData();
    return () => h(ReadingActions, { currentPath: page.value.path });
  },
});

const VuePressRendererSwitcher = defineComponent({
  name: "VuePressRendererSwitcher",
  setup() {
    const page = usePageData();
    return () => h(RendererSwitcher, { renderer: "vuepress", logicalPath: page.value.path });
  },
});

export default defineClientConfig({
  enhance({ app }) {
    app.component("LearningCenter", LearningCenter);
    app.component("PracticeDeck", PracticeDeck);
    app.component("AlgorithmLab", AlgorithmLab);
    app.component("BinarySearchDemo", BinarySearchDemo);
    app.component("ReadingActions", VuePressReadingActions);
    app.component("RendererSwitcher", VuePressRendererSwitcher);
  },
});
