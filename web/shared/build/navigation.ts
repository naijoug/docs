import fs from "node:fs";
import path from "node:path";
import { fileToLogicalPath, formatRendererUrl, type RendererInfo } from "../site-meta";

export interface NavItemSpec {
  text: string;
  link?: string;
  icon?: string;
  children?: NavItemSpec[];
}

export interface SidebarNodeSpec {
  text: string;
  link?: string;
  prefix?: string;
  icon?: string;
  collapsible?: boolean;
  children?: "structure" | (SidebarNodeSpec | string)[];
}

export interface ResolvedSidebarItem {
  text: string;
  link?: string; // canonical logical path, e.g. "/programmer/core/" or "/programmer/system/cpu-scheduling.html"
  collapsed?: boolean;
  items?: ResolvedSidebarItem[];
}

export const NAV_ITEMS: NavItemSpec[] = [
  {
    text: "基础",
    link: "/programmer/",
    children: [
      { text: "数据结构 + 算法", link: "/programmer/core/" },
      { text: "网络知识", link: "/programmer/network/" },
      { text: "操作系统", link: "/programmer/system/" },
      { text: "业务知识", link: "/programmer/biz/" },
      { text: "实用工具", link: "/programmer/tool/" },
    ],
  },
  {
    text: "编程",
    link: "/programming/",
    children: [
      {
        text: "编程语言",
        link: "/programming/lang/",
        children: [
          { text: "Swift", link: "/programming/lang/swift/" },
          { text: "Java", link: "/programming/lang/java/" },
          { text: "Dart", link: "/programming/lang/dart/" },
          { text: "Python", link: "/programming/lang/python/" },
          { text: "JavaScript", link: "/programming/lang/javascript/" },
          { text: "TypeScript", link: "/programming/lang/typescript/" },
        ],
      },
      {
        text: "概念知识",
        link: "/programming/topic/",
        children: [
          { text: "编程范式", link: "/programming/topic/paradigm.html" },
          { text: "编码规范", link: "/programming/topic/code-style.html" },
          { text: "设计模式", link: "/programming/topic/design-pattern.html" },
          { text: "密码学", link: "/programming/topic/cryptology.html" },
        ],
      },
    ],
  },
  {
    text: "前端",
    link: "/frontend/",
    children: [
      {
        text: "客户端",
        link: "/frontend/client/",
        children: [
          { text: "iOS", link: "/frontend/client/ios/" },
          { text: "Android", link: "/frontend/client/android/" },
          { text: "Flutter", link: "/frontend/client/flutter/" },
        ],
      },
      {
        text: "Web 端",
        link: "/frontend/web/",
        children: [
          { text: "HTML", link: "/frontend/web/html/" },
          { text: "Vue", link: "/frontend/web/vue/" },
          { text: "React", link: "/frontend/web/react/" },
        ],
      },
    ],
  },
  {
    text: "后端",
    link: "/backend/",
    children: [
      { text: "服务器", link: "/backend/server/" },
      { text: "数据库", link: "/backend/database/" },
      { text: "服务框架", link: "/backend/service/" },
    ],
  },
  {
    text: "练习",
    children: [
      { text: "学习中心", link: "/learn.html" },
      { text: "学习路线", link: "/guide.html" },
      { text: "刷题训练", link: "/leetcode/training.html" },
      { text: "面试题", link: "/interview/" },
      { text: "LeetCode", link: "/leetcode/" },
      { text: "AI 编程审查练习", link: "/trending/ai/failure-output-driven-ai-coding-drill.html" },
    ],
  },
  {
    text: "热门",
    link: "/trending/",
    children: [
      { text: "人工智能", link: "/trending/ai/" },
      { text: "区块链", link: "/trending/blockchain/" },
      { text: "其它技术", link: "/trending/topic/" },
    ],
  },
  {
    text: "Awesome",
    link: "/awesome/",
    children: [
      { text: "通用资源", link: "/awesome/general/" },
      { text: "人工智能", link: "/awesome/ai/" },
      { text: "前端", link: "/awesome/frontend/" },
      { text: "后端", link: "/awesome/backend/" },
      { text: "编程", link: "/awesome/programming/" },
      { text: "区块链", link: "/awesome/blockchain/" },
      { text: "工具", link: "/awesome/tools/" },
    ],
  },
  {
    text: "Digest",
    link: "/digest/",
    children: [
      { text: "每日热点", link: "/digest/daily/" },
      { text: "每周总结", link: "/digest/weekly/" },
      { text: "每月总结", link: "/digest/monthly/" },
    ],
  },
];

export const SECTION_SIDEBARS: Record<string, SidebarNodeSpec[]> = {
  "/programmer/": [
    {
      text: "数据结构 + 算法",
      link: "core/",
      prefix: "core/",
      collapsible: true,
      children: [
        { text: "数据结构", link: "data-structure/", prefix: "data-structure/", collapsible: true, children: "structure" },
        { text: "算法", link: "algorithm/", prefix: "algorithm/", collapsible: true, children: "structure" },
      ],
    },
    { text: "操作系统", link: "system/", prefix: "system/", collapsible: true, children: "structure" },
    { text: "网络知识", link: "network/", prefix: "network/", collapsible: true, children: "structure" },
    { text: "业务知识", link: "biz/", prefix: "biz/", collapsible: true, children: "structure" },
    { text: "实用工具", link: "tool/", prefix: "tool/", collapsible: true, children: "structure" },
  ],
  "/programming/": [
    {
      text: "编程语言",
      link: "lang/",
      prefix: "lang/",
      collapsible: true,
      children: [
        { text: "Swift", link: "swift/", prefix: "swift/", collapsible: true, children: "structure" },
        { text: "Java", link: "java/", prefix: "java/", collapsible: true, children: "structure" },
        { text: "Dart", link: "dart/", prefix: "dart/", collapsible: true, children: "structure" },
        { text: "Python", link: "python/", prefix: "python/", collapsible: true, children: "structure" },
        { text: "JavaScript", link: "javascript/", prefix: "javascript/", collapsible: true, children: "structure" },
        { text: "TypeScript", link: "typescript/", prefix: "typescript/", collapsible: true, children: "structure" },
        "cpp",
        "ruby",
      ],
    },
    { text: "概念知识", link: "topic/", prefix: "topic/", collapsible: true, children: "structure" },
  ],
  "/frontend/": [
    {
      text: "客户端",
      link: "client/",
      prefix: "client/",
      collapsible: true,
      children: [
        {
          text: "iOS",
          link: "ios/",
          prefix: "ios/",
          collapsible: true,
          children: [
            { text: "基础知识", link: "basic/", prefix: "basic/", collapsible: true, children: "structure" },
            { text: "进阶知识", link: "advanced/", prefix: "advanced/", collapsible: true, children: "structure" },
            { text: "小技巧", link: "tip/", prefix: "tip/", collapsible: true, children: "structure" },
          ],
        },
        { text: "Android", link: "android/", prefix: "android/", collapsible: true, children: "structure" },
        { text: "Flutter", link: "flutter/", prefix: "flutter/", collapsible: true, children: "structure" },
      ],
    },
    {
      text: "Web 端",
      link: "web/",
      prefix: "web/",
      collapsible: true,
      children: [
        { text: "HTML", link: "html/", prefix: "html/", collapsible: true, children: "structure" },
        { text: "Vue", link: "vue/", prefix: "vue/", collapsible: true, children: "structure" },
        { text: "React", link: "react/", prefix: "react/", collapsible: true, children: "structure" },
        { text: "专题", link: "topic/", prefix: "topic/", collapsible: true, children: "structure" },
        { text: "包管理", link: "package/", prefix: "package/", collapsible: true, children: "structure" },
        { text: "工具箱", link: "tool/", prefix: "tool/", collapsible: true, children: "structure" },
      ],
    },
  ],
  "/backend/": [
    { text: "服务器", link: "server/", prefix: "server/", collapsible: true, children: "structure" },
    { text: "数据库", link: "database/", prefix: "database/", collapsible: true, children: "structure" },
    { text: "服务框架", link: "service/", prefix: "service/", collapsible: true, children: "structure" },
  ],
  "/trending/": [
    { text: "人工智能", link: "ai/", prefix: "ai/", collapsible: true, children: "structure" },
    {
      text: "区块链",
      link: "blockchain/",
      prefix: "blockchain/",
      collapsible: true,
      children: [
        { text: "比特币", link: "bitcoin/", prefix: "bitcoin/", collapsible: true, children: "structure" },
        { text: "以太坊", link: "ethereum/", prefix: "ethereum/", collapsible: true, children: "structure" },
        { text: "EOS", link: "eos/", prefix: "eos/", collapsible: true, children: "structure" },
      ],
    },
    { text: "其它技术", link: "topic/", prefix: "topic/", collapsible: true, children: "structure" },
  ],
  "/article/": [
    { text: "程序员", link: "programmer/", prefix: "programmer/", collapsible: true, children: "structure" },
    { text: "阅读者", link: "reader/", prefix: "reader/", collapsible: true, children: "structure" },
    { text: "收集器", link: "collector/", prefix: "collector/", collapsible: true, children: "structure" },
  ],
  "/interview/": [
    { text: "经典面试题", link: "core/", prefix: "core/", collapsible: true, children: "structure" },
    { text: "iOS", link: "ios/", prefix: "ios/", collapsible: true, children: "structure" },
    { text: "Flutter", link: "flutter/", prefix: "flutter/", collapsible: true, children: "structure" },
    { text: "Web", link: "web/", prefix: "web/", collapsible: true, children: "structure" },
  ],
  "/leetcode/": [
    { text: "刷题训练", link: "training.html" },
    { text: "Problems", link: "problems/", prefix: "problems/", collapsible: true, children: "structure" },
    { text: "Solutions", link: "solutions/", prefix: "solutions/", collapsible: true, children: "structure" },
    { text: "Books", link: "books/", prefix: "books/", collapsible: true, children: "structure" },
  ],
  "/awesome/": [
    { text: "通用资源", link: "general/", prefix: "general/", collapsible: true, children: "structure" },
    { text: "人工智能", link: "ai/", prefix: "ai/", collapsible: true, children: "structure" },
    { text: "前端", link: "frontend/", prefix: "frontend/", collapsible: true, children: "structure" },
    { text: "后端", link: "backend/", prefix: "backend/", collapsible: true, children: "structure" },
    { text: "编程", link: "programming/", prefix: "programming/", collapsible: true, children: "structure" },
    { text: "区块链", link: "blockchain/", prefix: "blockchain/", collapsible: true, children: "structure" },
    { text: "工具", link: "tools/", prefix: "tools/", collapsible: true, children: "structure" },
  ],
  "/digest/": [
    { text: "每日热点", link: "daily/", prefix: "daily/", collapsible: true, children: "structure" },
    { text: "每周总结", link: "weekly/", prefix: "weekly/", collapsible: true, children: "structure" },
    { text: "每月总结", link: "monthly/", prefix: "monthly/", collapsible: true, children: "structure" },
  ],
};

export interface ParsedFrontmatter {
  title?: string;
  shortTitle?: string;
  order?: number;
  index?: boolean;
  dirIndex?: boolean;
  dirOrder?: number;
  dirText?: string;
}

function unquote(val: string): string {
  const s = val.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

export function parseSimpleFrontmatter(filePath: string): ParsedFrontmatter {
  const content = fs.readFileSync(filePath, "utf-8");
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const result: ParsedFrontmatter = {};
  if (!match) return result;

  const lines = match[1].split(/\r?\n/);
  let inDir = false;
  for (const line of lines) {
    if (/^\S/.test(line)) {
      inDir = /^dir\s*:/.test(line);
      const kv = line.match(/^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/);
      if (!kv) continue;
      const [, key, rawVal] = kv;
      const val = unquote(rawVal);
      if (key === "title" && val) result.title = val;
      else if (key === "shortTitle" && val) result.shortTitle = val;
      else if (key === "order" && val !== "" && !Number.isNaN(Number(val))) result.order = Number(val);
      else if (key === "index") result.index = val !== "false";
    } else if (inDir) {
      const kv = line.match(/^\s+([a-zA-Z0-9_-]+)\s*:\s*(.*)$/);
      if (!kv) continue;
      const [, key, rawVal] = kv;
      const val = unquote(rawVal);
      if (key === "index") result.dirIndex = val !== "false";
      else if (key === "order" && val !== "" && !Number.isNaN(Number(val))) result.dirOrder = Number(val);
      else if (key === "text" && val) result.dirText = val;
    }
  }
  return result;
}

interface SortableEntry {
  isReadme: boolean;
  order?: number;
  filename: string;
  title: string;
  item: ResolvedSidebarItem;
}

function orderRank(order?: number): [number, number] {
  if (typeof order === "number" && order > 0) return [0, order];
  if (typeof order === "number" && order < 0) return [2, order];
  return [1, 0];
}

function compareEntries(a: SortableEntry, b: SortableEntry): number {
  if (a.isReadme !== b.isReadme) return a.isReadme ? -1 : 1;
  const [ra, va] = orderRank(a.order);
  const [rb, vb] = orderRank(b.order);
  if (ra !== rb) return ra - rb;
  if (va !== vb) return va - vb;
  const byFile = a.filename.localeCompare(b.filename, "en", { numeric: true });
  if (byFile !== 0) return byFile;
  return a.title.localeCompare(b.title, "zh-CN");
}

function scanStructure(docsDir: string, relDir: string): ResolvedSidebarItem[] {
  const fullDir = path.join(docsDir, relDir);
  if (!fs.existsSync(fullDir)) return [];

  const entries: SortableEntry[] = [];
  for (const dirent of fs.readdirSync(fullDir, { withFileTypes: true })) {
    if (dirent.name.startsWith(".") || dirent.name === "media" || dirent.name === "template") {
      continue;
    }
    const childRel = path.posix.join(relDir, dirent.name);
    const childFull = path.join(docsDir, childRel);

    if (dirent.isDirectory()) {
      const readmePath = path.join(childFull, "README.md");
      let fm: ParsedFrontmatter = {};
      if (fs.existsSync(readmePath)) {
        fm = parseSimpleFrontmatter(readmePath);
        if (fm.dirIndex === false) continue;
      }
      const children = scanStructure(docsDir, childRel);
      const hasReadme = fs.existsSync(readmePath);
      if (!children.length && !hasReadme) continue;
      const title = fm.dirText || fm.shortTitle || fm.title || dirent.name;
      entries.push({
        isReadme: false,
        order: fm.dirOrder ?? fm.order,
        filename: dirent.name,
        title,
        item: {
          text: title,
          link: hasReadme ? `/${childRel}/` : undefined,
          collapsed: true,
          items: children.length ? children : undefined,
        },
      });
    } else if (dirent.isFile() && dirent.name.endsWith(".md")) {
      if (dirent.name === "README.md") continue;
      const fm = parseSimpleFrontmatter(childFull);
      if (fm.index === false) continue;
      const title = fm.shortTitle || fm.title || dirent.name.replace(/\.md$/, "");
      entries.push({
        isReadme: false,
        order: fm.order,
        filename: dirent.name,
        title,
        item: {
          text: title,
          link: fileToLogicalPath(childRel),
        },
      });
    }
  }

  entries.sort(compareEntries);
  return entries.map((e) => e.item);
}

function resolveNode(docsDir: string, baseRel: string, node: SidebarNodeSpec | string): ResolvedSidebarItem | null {
  if (typeof node === "string") {
    const clean = node.replace(/\.md$/, "");
    const relMd = path.posix.join(baseRel, `${clean}.md`);
    const fullMd = path.join(docsDir, relMd);
    if (!fs.existsSync(fullMd)) return null;
    const fm = parseSimpleFrontmatter(fullMd);
    return {
      text: fm.shortTitle || fm.title || clean,
      link: fileToLogicalPath(relMd),
    };
  }

  const nextPrefix = node.prefix ? path.posix.join(baseRel, node.prefix.replace(/\/$/, "")) : baseRel;
  let link: string | undefined;
  if (node.link) {
    if (node.link.startsWith("/")) {
      link = node.link;
    } else if (node.link.endsWith("/")) {
      const targetDir = path.posix.join(baseRel, node.link.replace(/\/$/, ""));
      if (fs.existsSync(path.join(docsDir, targetDir, "README.md"))) {
        link = `/${targetDir}/`;
      }
    } else {
      const targetRel = path.posix.join(baseRel, node.link.replace(/\.html$/, ".md"));
      link = fileToLogicalPath(targetRel);
    }
  }

  let items: ResolvedSidebarItem[] | undefined;
  if (node.children === "structure") {
    items = scanStructure(docsDir, nextPrefix);
  } else if (Array.isArray(node.children)) {
    items = node.children
      .map((child) => resolveNode(docsDir, nextPrefix, child))
      .filter((x): x is ResolvedSidebarItem => x !== null);
  }

  return {
    text: node.text,
    link,
    collapsed: node.collapsible ? true : undefined,
    items: items?.length ? items : undefined,
  };
}

export function resolveSectionSidebars(docsDir: string): Record<string, ResolvedSidebarItem[]> {
  const out: Record<string, ResolvedSidebarItem[]> = {};
  for (const [sectionPrefix, nodes] of Object.entries(SECTION_SIDEBARS)) {
    const baseRel = sectionPrefix.replace(/^\/|\/$/g, "");
    out[sectionPrefix] = nodes
      .map((n) => resolveNode(docsDir, baseRel, n))
      .filter((x): x is ResolvedSidebarItem => x !== null);
  }
  return out;
}

export function formatNavForVitePress(items: NavItemSpec[] = NAV_ITEMS): any[] {
  return items.map((item) => {
    if (item.children?.length) {
      return {
        text: item.text,
        items: formatNavForVitePress(item.children),
      };
    }
    return {
      text: item.text,
      link: item.link || "/",
    };
  });
}

export function formatSidebarForVitePress(docsDir: string): Record<string, any[]> {
  const resolved = resolveSectionSidebars(docsDir);
  const mapItems = (items: ResolvedSidebarItem[]): any[] =>
    items.map((item) => ({
      text: item.text,
      ...(item.link ? { link: item.link } : {}),
      ...(item.items?.length ? { collapsed: item.collapsed ?? true, items: mapItems(item.items) } : {}),
    }));

  const sidebar: Record<string, any[]> = {};
  for (const [prefix, items] of Object.entries(resolved)) {
    sidebar[prefix] = mapItems(items);
  }
  sidebar["/"] = [
    { text: "文档目录", link: "/guide.html" },
    { text: "学习中心", link: "/learn.html" },
    { text: "刷题训练", link: "/leetcode/training.html" },
  ];
  return sidebar;
}

export function formatNavForRenderer(
  renderer: Pick<RendererInfo, "base" | "urlStyle">,
  items: NavItemSpec[] = NAV_ITEMS,
): { text: string; href?: string; children?: { text: string; href?: string; children?: { text: string; href?: string }[] }[] }[] {
  return items.map((item) => ({
    text: item.text,
    ...(item.link ? { href: formatRendererUrl(item.link, renderer) } : {}),
    ...(item.children?.length ? { children: formatNavForRenderer(renderer, item.children) } : {}),
  }));
}
