import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vitepress";
import markdownItMark from "markdown-it-mark";
import markdownItSub from "markdown-it-sub";
import markdownItSup from "markdown-it-sup";
import {
  canonicalSiteUrl,
  fileToLogicalPath,
  SITE_DESCRIPTION,
  SITE_TITLE,
} from "../../shared/site-meta";
import {
  formatNavForVitePress,
  formatSidebarForVitePress,
} from "../../shared/build/navigation";
import {
  buildHealthReport,
  buildKnowledgeFromMarkdown,
  buildPracticeData,
  buildReadingIndex,
  collectMarkdownFiles,
} from "../../shared/build/content-data";
import {
  convertCodeTabsToCodeGroup,
  zhTokenize,
} from "../../shared/build/markdown-containers";
import { resolveMarkdownIncludes } from "../../shared/build/include-resolver";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../..");
const docsDir = path.resolve(repoRoot, "documents");
const sharedDir = path.resolve(__dirname, "../../shared");
const sharedPublicDir = path.resolve(sharedDir, "public");
const base = "/docs/vitepress/";

// Match @mdit-vue/shared slugify used by VitePress markdown-it-anchor
const rControl = /[\u0000-\u001f]/g;
const rSpecial = /[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g;
const rCombining = /[\u0300-\u036F]/g;
function vitepressSlugify(str: string): string {
  return str
    .normalize("NFKD")
    .replace(rCombining, "")
    .replace(rControl, "")
    .replace(rSpecial, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/^(\d)/, "_$1")
    .toLowerCase();
}

function createSharedDataPlugin(): {
  plugin: Plugin;
  writeKnowledgeToDist: (outDir: string) => void;
} {
  let cached: {
    reading: ReturnType<typeof buildReadingIndex>;
    practice: ReturnType<typeof buildPracticeData>;
    health: ReturnType<typeof buildHealthReport>;
    knowledge: ReturnType<typeof buildKnowledgeFromMarkdown>;
  } | null = null;

  function ensureData() {
    if (cached) return cached;
    const files = collectMarkdownFiles(docsDir);
    cached = {
      reading: buildReadingIndex(files),
      practice: buildPracticeData(
        files,
        { base, urlStyle: "html" },
        (headingRaw) => {
          const m = headingRaw.match(/^(\d+)(.*)$/);
          if (!m) return vitepressSlugify(headingRaw);
          return "_" + m[1] + (m[2].includes("✅") ? "-✅" : "");
        },
      ),
      health: buildHealthReport(files, repoRoot),
      knowledge: buildKnowledgeFromMarkdown(files, vitepressSlugify),
    };
    return cached;
  }

  const virtualIds: Record<string, string> = {
    "virtual:docs-reading": "\0virtual:docs-reading",
    "virtual:docs-practice": "\0virtual:docs-practice",
    "virtual:docs-health": "\0virtual:docs-health",
    "virtual:docs-knowledge": "\0virtual:docs-knowledge",
  };

  const plugin: Plugin = {
    name: "vitepress-docs-shared-data",
    resolveId(id, _importer, options) {
      if (options?.ssr && (id === "vue" || id === "vue/server-renderer")) {
        return { id, external: true };
      }
      return virtualIds[id];
    },
    load(id) {
      if (id === virtualIds["virtual:docs-reading"]) {
        return `export default ${JSON.stringify(ensureData().reading)};`;
      }
      if (id === virtualIds["virtual:docs-practice"]) {
        return `export default ${JSON.stringify(ensureData().practice)};`;
      }
      if (id === virtualIds["virtual:docs-health"]) {
        return `export default ${JSON.stringify(ensureData().health)};`;
      }
      if (id === virtualIds["virtual:docs-knowledge"]) {
        return `export default ${JSON.stringify(ensureData().knowledge)};`;
      }
      return null;
    },
  };

  return {
    plugin,
    writeKnowledgeToDist(outDir: string) {
      fs.writeFileSync(
        path.join(outDir, "knowledge.json"),
        JSON.stringify(ensureData().knowledge),
        "utf-8",
      );
    },
  };
}

const sharedData = createSharedDataPlugin();

export default defineConfig({
  srcDir: "../../documents",
  srcExclude: ["**/.vuepress/**"],
  base,
  lang: "zh-CN",
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  metaChunk: true,
  ignoreDeadLinks: true,

  head: [
    ["link", { rel: "icon", href: `${base}favicon.ico` }],
    ["meta", { name: "robots", content: "noindex, nofollow" }],
  ],

  rewrites(id) {
    if (id === "README.md") return "index.md";
    if (id.endsWith("/README.md")) return id.slice(0, -"/README.md".length) + "/index.md";
    if (id.endsWith(".html.md")) return id.slice(0, -".html.md".length) + ".md";
    return id;
  },

  transformPageData(pageData) {
    const logicalPath = fileToLogicalPath(pageData.filePath);
    pageData.frontmatter.head ??= [];
    pageData.frontmatter.head.push([
      "link",
      { rel: "canonical", href: canonicalSiteUrl(logicalPath) },
    ]);
    // Avoid Theme Hope home frontmatter breaking VitePress layout
    if (pageData.filePath === "README.md") {
      pageData.frontmatter.layout = "page";
      pageData.frontmatter.sidebar = false;
      pageData.frontmatter.aside = false;
    }
    if (pageData.filePath === "learn.md") {
      pageData.frontmatter.sidebar = false;
      pageData.frontmatter.aside = false;
    }
  },

  markdown: {
    config(md) {
      md.use(markdownItMark);
      md.use(markdownItSub);
      md.use(markdownItSup);

      // Convert Theme Hope `::: code-tabs` + `@tab` into VitePress `::: code-group`
      // and normalize extensionless relative Markdown links before block parsing.
      md.core.ruler.before("block", "hope_compat", (state) => {
        state.src = convertCodeTabsToCodeGroup(state.src);
        const currentFile: string | undefined = state.env?.realPath || state.env?.path;
        if (currentFile) {
          const dir = path.dirname(currentFile);
          // Rewrite relative README.md, *.html.md, and extensionless Markdown links.
          state.src = state.src.replace(
            /\]\((?!https?:|mailto:|tel:|#|\/)([^)\s#?]+?)(\?[^)#]*)?(#[^)]*)?\)/g,
            (full, linkPath: string, query = "", hash = "") => {
              if (linkPath === "README.md") {
                return `](./${query}${hash})`;
              }
              if (linkPath.endsWith("/README.md")) {
                return `](${linkPath.slice(0, -"README.md".length)}${query}${hash})`;
              }
              if (linkPath.endsWith(".html.md")) {
                return `](${linkPath.slice(0, -".html.md".length)}.md${query}${hash})`;
              }
              if (linkPath.endsWith("/") || /\.[a-zA-Z0-9]+$/.test(linkPath)) {
                return full;
              }
              const candidateMd = path.resolve(dir, linkPath + ".md");
              if (fs.existsSync(candidateMd)) {
                return `](${linkPath}.md${query}${hash})`;
              }
              const candidateDir = path.resolve(dir, linkPath, "README.md");
              if (fs.existsSync(candidateDir)) {
                return `](${linkPath}/${query}${hash})`;
              }
              return full;
            },
          );
        }
      });
    },
  },

  themeConfig: {
    logo: "/logo.svg",
    siteTitle: SITE_TITLE,
    nav: formatNavForVitePress(),
    sidebar: formatSidebarForVitePress(docsDir),
    outline: { level: [2, 3], label: "目录" },
    docFooter: { prev: "上一页", next: "下一页" },
    lastUpdated: { text: "最近更新" },
    returnToTopLabel: "返回顶部",
    sidebarMenuLabel: "菜单",
    darkModeSwitchLabel: "主题",
    socialLinks: [{ icon: "github", link: "https://github.com/naijoug/docs" }],
    editLink: {
      pattern: "https://github.com/naijoug/docs/edit/main/documents/:path",
      text: "在 GitHub 上编辑此页",
    },
    search: {
      provider: "local",
      options: {
        miniSearch: {
          options: {
            tokenize: zhTokenize,
          },
          searchOptions: {
            fuzzy: 0.2,
            prefix: true,
            boost: { title: 4, text: 2, titles: 1 },
          },
        },
        translations: {
          button: { buttonText: "搜索文档", buttonAriaLabel: "搜索文档" },
          modal: {
            noResultsText: "未找到相关内容",
            resetButtonTitle: "清除查询",
            footer: { selectText: "选择", navigateText: "切换", closeText: "关闭" },
          },
        },
      },
    },
  },

  vite: {
    publicDir: sharedPublicDir,
    resolve: {
      alias: [
        {
          find: /^vue$/,
          replacement: path.resolve(__dirname, "../node_modules/vue/dist/vue.runtime.esm-bundler.js"),
        },
      ],
    },
    plugins: [
      {
        name: "vitepress-hope-include-pre",
        enforce: "pre",
        transform(code, id) {
          if (!id.endsWith(".md") || !code.includes("@include:")) return null;
          return resolveMarkdownIncludes(code, { docsDir, currentFile: id });
        },
      },
      sharedData.plugin,
    ],
    server: {
      fs: {
        allow: [repoRoot],
      },
    },
  },

  buildEnd(siteConfig) {
    sharedData.writeKnowledgeToDist(siteConfig.outDir);
    // Preserve redirects from old double-suffix *.html.html URLs
    for (const relDir of ["frontend/web/html", "interview/web"]) {
      const legacyDir = path.join(siteConfig.outDir, relDir);
      if (fs.existsSync(path.join(legacyDir, "0x01.html"))) {
        fs.writeFileSync(
          path.join(legacyDir, "0x01.html.html"),
          `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=./0x01.html"><link rel="canonical" href="${canonicalSiteUrl(`/${relDir}/0x01.html`)}"><title>Redirecting…</title></head><body><a href="./0x01.html">HTML</a></body></html>`,
          "utf-8",
        );
      }
    }
  },
});
