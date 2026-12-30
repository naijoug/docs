import DefaultTheme from "vitepress/theme";
import type { Theme } from "vitepress";
import reading from "virtual:docs-reading";
import practice from "virtual:docs-practice";
import health from "virtual:docs-health";
import AlgorithmLab from "../../../shared/components/AlgorithmLab.vue";
import BinarySearchDemo from "../../../shared/components/BinarySearchDemo.vue";
import LearningCenter from "../../../shared/components/LearningCenter.vue";
import PracticeDeck from "../../../shared/components/PracticeDeck.vue";
import ReadingActions from "../../../shared/components/ReadingActions.vue";
import RendererSwitcher from "../../../shared/components/RendererSwitcher.vue";
import { setDocsRuntime } from "../../../shared/components/runtime";
import { zhTokenize } from "../../../shared/build/markdown-containers";
import type { Knowledge } from "../../../shared/components/learning";
import Layout from "./Layout.vue";
import "./custom.css";

const BASE = "/docs/vitepress/";

setDocsRuntime({
  renderer: "vitepress",
  base: BASE,
  urlStyle: "html",
  reading,
  practice,
  health,
  async loadKnowledge(): Promise<Knowledge[]> {
    if (import.meta.env.DEV) {
      return (await import("virtual:docs-knowledge")).default;
    }
    const response = await fetch(`${BASE}knowledge.json`, { cache: "no-cache" });
    if (!response.ok) throw new Error("Index unavailable");
    return (await response.json()) as Knowledge[];
  },
});

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app, siteData }) {
    // Re-attach the Chinese Intl.Segmenter tokenizer on the client so query
    // tokenization matches the server-built MiniSearch index.
    const search = siteData.value.themeConfig?.search;
    if (search && search.provider === "local") {
      search.options ??= {};
      search.options.miniSearch ??= {};
      search.options.miniSearch.options ??= {};
      search.options.miniSearch.options.tokenize = zhTokenize;
    }

    app.component("LearningCenter", LearningCenter);
    app.component("PracticeDeck", PracticeDeck);
    app.component("AlgorithmLab", AlgorithmLab);
    app.component("BinarySearchDemo", BinarySearchDemo);
    app.component("ReadingActions", ReadingActions);
    app.component("RendererSwitcher", RendererSwitcher);
  },
} satisfies Theme;
