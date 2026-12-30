import type { App } from "vue";
import reading from "virtual:docs-reading";
import practice from "virtual:docs-practice";
import health from "virtual:docs-health";
import { setDocsRuntime } from "../../shared/components/runtime";
import type { Knowledge } from "../../shared/components/learning";

const BASE = "/docs/";

function initRuntime() {
  setDocsRuntime({
    renderer: "astro",
    base: BASE,
    urlStyle: "clean",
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
}

initRuntime();

export default (_app: App) => {
  initRuntime();
};
