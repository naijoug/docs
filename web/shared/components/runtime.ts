import { getRenderer, formatRendererUrl, type RendererId, type UrlStyle } from "../site-meta";
import type { Knowledge } from "./learning";

export interface ReadingEntry {
  path: string;
  title: string;
  related: string[];
}

export interface PracticeQuestion {
  id: string;
  title: string;
  original: string;
  method: string;
  level: string;
  url: string;
  batch: number;
}

export interface HealthIssue {
  path: string;
  line: number;
  scope: string;
  rule: string;
  url?: string;
  title: string;
}

export interface HealthData {
  issues: HealthIssue[];
  articles: number;
  pages: number;
}

export interface DocsRuntime {
  renderer: RendererId;
  base: string;
  urlStyle: UrlStyle;
  getCurrentLogicalPath?: () => string;
  reading: ReadingEntry[];
  practice: PracticeQuestion[];
  health: HealthData;
  loadKnowledge: () => Promise<Knowledge[]>;
}

let activeRuntime: DocsRuntime = {
  renderer: "astro",
  base: "/docs/",
  urlStyle: "clean",
  reading: [],
  practice: [],
  health: { issues: [], articles: 0, pages: 0 },
  async loadKnowledge() {
    const response = await fetch("/docs/knowledge.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("Index unavailable");
    return (await response.json()) as Knowledge[];
  },
};

export function setDocsRuntime(runtime: DocsRuntime): void {
  activeRuntime = runtime;
}

export function getDocsRuntime(): DocsRuntime {
  return activeRuntime;
}

export function resolveDocUrl(logicalPath: string, runtime: DocsRuntime = activeRuntime): string {
  return formatRendererUrl(logicalPath, { base: runtime.base, urlStyle: runtime.urlStyle });
}

export function resolveRendererSwitchUrl(logicalPath: string, target: RendererId): string {
  return formatRendererUrl(logicalPath, getRenderer(target));
}
