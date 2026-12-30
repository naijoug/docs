export const SITE_ORIGIN = "https://naijoug.github.io";
export const SITE_ROOT_BASE = "/docs/";
export const SITE_TITLE = "文档库";
export const SITE_DESCRIPTION = "一个程序员的个人文档库";

export type RendererId = "astro" | "vitepress" | "vuepress";
export type UrlStyle = "clean" | "html";

export interface RendererInfo {
  id: RendererId;
  label: string;
  shortLabel: string;
  base: string;
  urlStyle: UrlStyle;
  description: string;
}

export const RENDERERS: readonly RendererInfo[] = [
  {
    id: "astro",
    label: "Astro + Starlight",
    shortLabel: "Astro",
    base: "/docs/",
    urlStyle: "clean",
    description: "默认主站 · 零水合 JS · Pagefind 分片搜索",
  },
  {
    id: "vitepress",
    label: "VitePress",
    shortLabel: "VitePress",
    base: "/docs/vitepress/",
    urlStyle: "html",
    description: "Vue 3 正式版 · MiniSearch 中文搜索",
  },
  {
    id: "vuepress",
    label: "VuePress + Hope",
    shortLabel: "VuePress",
    base: "/docs/vuepress/",
    urlStyle: "html",
    description: "历史基线 · Theme Hope · Slimsearch",
  },
];

export function getRenderer(id: RendererId): RendererInfo {
  return RENDERERS.find((r) => r.id === id) || RENDERERS[0];
}

/**
 * Convert a documents-relative Markdown file path (POSIX slashes) into the
 * canonical logical path shared across renderers and localStorage records:
 *   "README.md"                            -> "/"
 *   "interview/README.md"                  -> "/interview/"
 *   "learn.md"                             -> "/learn.html"
 *   "frontend/web/html/0x01.html.md"       -> "/frontend/web/html/0x01.html"
 */
export function fileToLogicalPath(relFilePath: string): string {
  const clean = relFilePath.replace(/\\/g, "/").replace(/^\/+/, "");
  if (clean === "README.md" || clean === "index.md") return "/";
  if (clean.endsWith("/README.md")) return "/" + clean.slice(0, -"README.md".length);
  if (clean.endsWith("/index.md")) return "/" + clean.slice(0, -"index.md".length);
  if (clean.endsWith(".html.md")) return "/" + clean.slice(0, -".md".length);
  if (clean.endsWith(".md")) return "/" + clean.slice(0, -3) + ".html";
  return "/" + clean;
}

/**
 * Strip any known renderer base (/docs/vuepress/, /docs/vitepress/, /docs/)
 * from a pathname, returning a logical path starting with "/".
 */
export function stripRendererBase(pathname: string, base?: string): string {
  const prefixes = base
    ? [base, "/docs/vuepress/", "/docs/vitepress/", "/docs/"]
    : ["/docs/vuepress/", "/docs/vitepress/", "/docs/"];
  let path = pathname || "/";
  for (const prefix of prefixes) {
    const norm = prefix.endsWith("/") ? prefix : prefix + "/";
    if (path === norm.slice(0, -1)) {
      path = "/";
      break;
    }
    if (path.startsWith(norm)) {
      path = "/" + path.slice(norm.length);
      break;
    }
  }
  if (!path.startsWith("/")) path = "/" + path;
  if (path.endsWith("/index.html")) path = path.slice(0, -"index.html".length);
  return path;
}

/**
 * Normalize an article key for localStorage so progress is shared across
 * Astro (clean URLs), VitePress (.html), and VuePress (.html).
 * Leaf articles always canonicalize to "/path/to/article.html" to stay
 * 100% compatible with existing VuePress localStorage records and lessons.ts.
 */
export function canonicalArticleKey(rawPath: string, base?: string): string {
  const clean = stripRendererBase(rawPath.split(/[?#]/)[0], base);
  if (clean === "/") return "/";
  if (clean.endsWith(".html")) return clean;
  const trimmed = clean.endsWith("/") ? clean.slice(0, -1) : clean;
  return trimmed + ".html";
}

/**
 * Format a canonical logical path (e.g. "/learn.html?view=review", "/interview/",
 * "/programmer/core/algorithm/0x02.search.html#sec") for a specific renderer.
 */
export function formatRendererUrl(
  logicalPath: string,
  renderer: Pick<RendererInfo, "base" | "urlStyle">,
): string {
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(logicalPath) || logicalPath.startsWith("#")) {
    return logicalPath;
  }
  const match = logicalPath.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);
  const rawPathname = match?.[1] || "/";
  const search = match?.[2] || "";
  const hash = match?.[3] || "";

  let pathname = rawPathname.startsWith("/") ? rawPathname : "/" + rawPathname;
  if (pathname.endsWith(".md")) {
    pathname = fileToLogicalPath(pathname.slice(1));
  }

  // Static files (non-.html assets such as /knowledge.json, /link-health.json, /logo.svg)
  const isAssetFile = /\/[^/]+\.(?!html$)[a-zA-Z0-9]+$/.test(pathname);
  if (!isAssetFile) {
    if (renderer.urlStyle === "clean") {
      if (pathname.endsWith("/index.html")) {
        pathname = pathname.slice(0, -"index.html".length);
      } else if (pathname.endsWith(".html")) {
        pathname = pathname.slice(0, -".html".length) + "/";
      } else if (!pathname.endsWith("/")) {
        pathname += "/";
      }
    } else {
      if (pathname.endsWith("/index.html")) {
        pathname = pathname.slice(0, -"index.html".length);
      }
    }
  }

  const base = renderer.base.endsWith("/") ? renderer.base : renderer.base + "/";
  return base + pathname.replace(/^\/+/, "") + search + hash;
}

/**
 * Compute canonical URL pointing at the default Astro site root (/docs/).
 */
export function canonicalSiteUrl(logicalPath: string): string {
  return SITE_ORIGIN + formatRendererUrl(logicalPath, getRenderer("astro"));
}

export interface HomeSectionCard {
  title: string;
  description?: string;
  link: string;
  icon: string;
}

export interface HomeSectionGroup {
  header: string;
  description?: string;
  icon: string;
  illustration: string;
  illustrationAlt: string;
  items: HomeSectionCard[];
}

export const HOME_ACTIONS = [
  { text: "文档目录", link: "/guide.html", icon: "compass", primary: true },
  { text: "学习中心", link: "/learn.html", icon: "spark", primary: false },
  { text: "刷题训练", link: "/leetcode/training.html", icon: "terminal", primary: false },
  { text: "练习二分查找", link: "/programmer/core/algorithm/0x02.search.html", icon: "algo", primary: false },
  { text: "个人博客", link: "https://naijoug.github.io/blog", icon: "blog", external: true },
];

export const HOME_SECTIONS: HomeSectionGroup[] = [
  {
    header: "程序员必备技能",
    description: "数据结构与算法、操作系统、计算机网络、业务抽象与工程工具。",
    icon: "algo",
    illustration: "/assets/illustrations/cs-fundamentals.svg",
    illustrationAlt: "二叉树搜索路径、操作系统 CPU 调度时间线与 TCP 三次握手示意图",
    items: [
      { title: "数据结构 + 算法", link: "/programmer/core/", icon: "algo", description: "数组、链表、树、图、搜索与动态规划" },
      { title: "操作系统", link: "/programmer/system/", icon: "cpu", description: "调度、进程线程、虚拟内存与锁" },
      { title: "网络知识", link: "/programmer/network/", icon: "network", description: "DNS、TCP、HTTP、HTTPS 与 WebSocket" },
      { title: "业务知识与工具", link: "/programmer/biz/", icon: "briefcase", description: "IM、订阅、音视频、Git 与日常工具" },
    ],
  },
  {
    header: "编程知识",
    description: "多语言核心语法对照与跨语言编程范式。",
    icon: "lang",
    illustration: "/assets/illustrations/programming-lang.svg",
    illustrationAlt: "多语言代码标签窗口与类型系统、并发模型及设计模式模块示意图",
    items: [
      { title: "编程语言", link: "/programming/lang/", icon: "lang", description: "Swift、Java、Dart、Python、JS/TS、Go、Rust" },
      { title: "编程范式与规范", link: "/programming/topic/paradigm.html", icon: "layers", description: "范式、编码规范、设计模式与密码学" },
      { title: "内存与多线程", link: "/programming/topic/memory.html", icon: "shield", description: "并发、缓存、错误处理与测试边界" },
    ],
  },
  {
    header: "前端与客户端",
    description: "移动端原生、跨平台与现代 Web 技术栈。",
    icon: "mobile",
    illustration: "/assets/illustrations/frontend-client.svg",
    illustrationAlt: "Web 浏览器组件树界面与 iOS/Flutter 移动端渲染帧率视图示意图",
    items: [
      { title: "iOS", link: "/frontend/client/ios/", icon: "mobile", description: "Objective-C、SwiftUI、内存与启动排查" },
      { title: "Android & Flutter", link: "/frontend/client/flutter/", icon: "layers", description: "组件、布局、渲染、状态与性能" },
      { title: "Web 端", link: "/frontend/web/", icon: "globe", description: "HTML、Vue、React、浏览器与构建工具" },
    ],
  },
  {
    header: "后端与系统设计",
    description: "服务器、数据库内核与分布式服务实践。",
    icon: "server",
    illustration: "/assets/illustrations/backend-system.svg",
    illustrationAlt: "网关、无状态服务集群、Redis 缓存与 PostgreSQL B+ 树存储架构示意图",
    items: [
      { title: "服务器", link: "/backend/server/", icon: "server", description: "Linux、Nginx、容器与运维排障" },
      { title: "数据库", link: "/backend/database/", icon: "database", description: "B+ 树、MVCC、锁、查询计划与 Redis" },
      { title: "服务框架与设计", link: "/backend/service/", icon: "cluster", description: "短链、分片上传、流式响应与一致性" },
    ],
  },
  {
    header: "练习、面试与刷题",
    description: "面向复习与自测的题库、路线与交互实验。",
    icon: "spark",
    illustration: "/assets/illustrations/practice-lab.svg",
    illustrationAlt: "滑动窗口数组实验、间隔复习记忆曲线与刷题进度卡片示意图",
    items: [
      { title: "学习中心", link: "/learn.html", icon: "spark", description: "知识地图、间隔复习、算法实验、站内问答与健康报告" },
      { title: "刷题训练", link: "/leetcode/training.html", icon: "terminal", description: "219+ 道题解按批次、方法、难度与错题本筛选" },
      { title: "面试题库", link: "/interview/", icon: "interview", description: "计算机基础、iOS、Flutter 与 Web 高频问答" },
      { title: "LeetCode 题库", link: "/leetcode/", icon: "algo", description: "按题号分卷与十大解题专题对照" },
    ],
  },
  {
    header: "热门技术、资源与简报",
    description: "AI 工程与 Agent 实践、精选资源清单与周期摘要。",
    icon: "brain",
    illustration: "/assets/illustrations/trending-digest.svg",
    illustrationAlt: "文档切片、向量检索图谱与带引用来源的 AI 问答生成流水线示意图",
    items: [
      { title: "人工智能", link: "/trending/ai/", icon: "brain", description: "RAG、Agent、评测、成本路由与代码审计" },
      { title: "区块链与前沿专题", link: "/trending/blockchain/", icon: "chain", description: "比特币、以太坊与前沿主题笔记" },
      { title: "Awesome 资源清单", link: "/awesome/", icon: "curated", description: "按领域整理的工具、项目与参考资料" },
      { title: "Digest 周期简报", link: "/digest/", icon: "digest", description: "每日热点、每周与每月技术总结" },
    ],
  },
];
