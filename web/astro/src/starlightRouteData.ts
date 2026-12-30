import path from "node:path";
import { defineRouteMiddleware } from "@astrojs/starlight/route-data";
import {
  resolveSectionSidebars,
  type ResolvedSidebarItem,
} from "../../shared/build/navigation";
import { formatRendererUrl, getRenderer, SITE_TITLE } from "../../shared/site-meta";

const ASTRO_RENDERER = getRenderer("astro");
const docsDir = path.resolve(process.cwd(), "../../documents");

let cachedSections: Record<string, ResolvedSidebarItem[]> | null = null;
function getSections() {
  if (!cachedSections) {
    cachedSections = resolveSectionSidebars(docsDir);
  }
  return cachedSections;
}

type StarlightSidebarEntry =
  | {
      type: "link";
      label: string;
      href: string;
      isCurrent: boolean;
      badge: undefined;
      attrs: Record<string, string | number | boolean | undefined>;
    }
  | {
      type: "group";
      label: string;
      entries: StarlightSidebarEntry[];
      collapsed: boolean;
      badge: undefined;
    };

function normalizePathname(p: string): string {
  const clean = decodeURI(p).replace(/\/+$/, "") || "/";
  return clean;
}

function toStarlightEntries(
  items: ResolvedSidebarItem[],
  currentPathname: string,
): { entries: StarlightSidebarEntry[]; containsCurrent: boolean } {
  let anyCurrent = false;
  const entries: StarlightSidebarEntry[] = [];

  for (const item of items) {
    const href = item.link ? formatRendererUrl(item.link, ASTRO_RENDERER) : undefined;
    const isSelfCurrent = href ? normalizePathname(href) === currentPathname : false;

    if (item.items?.length) {
      const sub = toStarlightEntries(item.items, currentPathname);
      const groupEntries: StarlightSidebarEntry[] = [];
      if (href) {
        groupEntries.push({
          type: "link",
          label: `${item.text}（概览）`,
          href,
          isCurrent: isSelfCurrent,
          badge: undefined,
          attrs: {},
        });
      }
      groupEntries.push(...sub.entries);
      const active = isSelfCurrent || sub.containsCurrent;
      if (active) anyCurrent = true;
      entries.push({
        type: "group",
        label: item.text,
        entries: groupEntries,
        collapsed: active ? false : (item.collapsed ?? true),
        badge: undefined,
      });
    } else if (href) {
      if (isSelfCurrent) anyCurrent = true;
      entries.push({
        type: "link",
        label: item.text,
        href,
        isCurrent: isSelfCurrent,
        badge: undefined,
        attrs: {},
      });
    }
  }

  return { entries, containsCurrent: anyCurrent };
}

function flattenLinks(entries: StarlightSidebarEntry[]): Extract<StarlightSidebarEntry, { type: "link" }>[] {
  const out: Extract<StarlightSidebarEntry, { type: "link" }>[] = [];
  for (const entry of entries) {
    if (entry.type === "link") out.push(entry);
    else out.push(...flattenLinks(entry.entries));
  }
  return out;
}

export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute;
  if (!route.id || route.id === "index") {
    const titleTag = route.head.find((h) => h.tag === "title");
    if (titleTag) titleTag.content = SITE_TITLE;
  }
  const currentPathname = normalizePathname(context.url.pathname);
  const sections = getSections();

  const relId = route.id || "";
  const firstSegment = relId.split("/")[0];
  const sectionKey = firstSegment ? `/${firstSegment}/` : "/";
  const matched = sections[sectionKey];

  const sourceItems: ResolvedSidebarItem[] = matched || [
    { text: "文档目录", link: "/guide.html" },
    { text: "学习中心", link: "/learn.html" },
    { text: "刷题训练", link: "/leetcode/training.html" },
  ];

  const { entries } = toStarlightEntries(sourceItems, currentPathname);
  route.sidebar = entries;

  // Update prev/next pagination to follow the active section sidebar order
  const flat = flattenLinks(entries);
  const idx = flat.findIndex((l) => l.isCurrent);
  if (idx >= 0) {
    route.pagination.prev = idx > 0 ? flat[idx - 1] : undefined;
    route.pagination.next = idx < flat.length - 1 ? flat[idx + 1] : undefined;
  } else {
    route.pagination.prev = undefined;
    route.pagination.next = undefined;
  }
});
