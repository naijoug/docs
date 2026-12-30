import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import vue from "@astrojs/vue";
import sitemap from "@astrojs/sitemap";
import GithubSlugger from "github-slugger";
import { visit } from "unist-util-visit";
import {
  formatRendererUrl,
  getRenderer,
  SITE_DESCRIPTION,
  SITE_ORIGIN,
  SITE_TITLE,
} from "../shared/site-meta";
import {
  buildHealthReport,
  buildKnowledgeFromMarkdown,
  buildPracticeData,
  buildReadingIndex,
  collectMarkdownFiles,
} from "../shared/build/content-data";
import { paths as lessonPaths } from "../shared/components/lessons";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../..");
const docsDir = path.resolve(repoRoot, "documents");
const sharedDir = path.resolve(__dirname, "../shared");
const sharedPublicDir = path.resolve(sharedDir, "public");
const ASTRO_RENDERER = getRenderer("astro");

function astroSlugify(text) {
  const m = text.trim().match(/^(\d+)(.*)$/);
  if (m) {
    return "_" + m[1] + (m[2].includes("✅") ? "-✅" : "");
  }
  const slugger = new GithubSlugger();
  return slugger.slug(text);
}

function getHastText(node) {
  if (!node) return "";
  if (node.type === "text") return node.value || "";
  if (Array.isArray(node.children)) return node.children.map(getHastText).join("");
  return "";
}

function rehypeNormalizeNumericHeadings() {
  return (tree) => {
    visit(tree, "element", (node) => {
      if (node.tagName === "h2") {
        const text = getHastText(node).trim();
        const m = text.match(/^(\d+)(.*)$/);
        if (m) {
          node.properties ??= {};
          node.properties.id = "_" + m[1] + (m[2].includes("✅") ? "-✅" : "");
        }
      }
    });
  };
}

function copyDocMediaToDir(targetMediaDir) {
  const mediaExts = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"]);
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".")) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile() && mediaExts.has(path.extname(entry.name).toLowerCase())) {
        const rel = path.relative(docsDir, full);
        const dest = path.join(targetMediaDir, rel);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.copyFileSync(full, dest);
      }
    }
  }
  walk(docsDir);
}

function writeRedirectStub(outDir, relHtmlFile, targetUrl) {
  const dest = path.join(outDir, relHtmlFile);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${targetUrl}"><link rel="canonical" href="${SITE_ORIGIN}${targetUrl}"><title>Redirecting…</title></head><body><a href="${targetUrl}">${targetUrl}</a></body></html>`;
  fs.writeFileSync(dest, html, "utf-8");
}

function docsSharedDataIntegration() {
  let cached = null;

  function ensureData() {
    if (cached) return cached;
    const files = collectMarkdownFiles(docsDir);
    cached = {
      reading: buildReadingIndex(files),
      practice: buildPracticeData(files, ASTRO_RENDERER, astroSlugify),
      health: buildHealthReport(files, repoRoot),
      knowledge: buildKnowledgeFromMarkdown(files, astroSlugify),
    };
    return cached;
  }

  const virtualIds = {
    "virtual:docs-reading": "\0virtual:docs-reading",
    "virtual:docs-practice": "\0virtual:docs-practice",
    "virtual:docs-health": "\0virtual:docs-health",
    "virtual:docs-knowledge": "\0virtual:docs-knowledge",
  };

  return {
    name: "naijoug-astro-shared-data",
    hooks: {
      "astro:config:setup"({ updateConfig }) {
        updateConfig({
          vite: {
            resolve: {
              alias: [
                {
                  find: /^vue$/,
                  replacement: path.resolve(__dirname, "node_modules/vue"),
                },
                {
                  find: /^vue\/server-renderer$/,
                  replacement: path.resolve(__dirname, "node_modules/vue/server-renderer"),
                },
              ],
            },
            plugins: [
              {
                name: "astro-docs-shared-virtual-data",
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
                configureServer(server) {
                  // Serve documents/ topic media directly under /docs/_media/ during dev
                  server.middlewares.use("/docs/_media", (req, res, next) => {
                    const rel = decodeURI((req.url || "").replace(/^\/+/, ""));
                    const full = path.resolve(docsDir, rel);
                    if (full.startsWith(docsDir + path.sep) && fs.existsSync(full) && fs.statSync(full).isFile()) {
                      fs.createReadStream(full).pipe(res);
                      return;
                    }
                    next();
                  });
                },
              },
            ],
            server: {
              fs: {
                allow: [repoRoot],
              },
            },
          },
        });
      },
      "astro:build:done"({ dir }) {
        const outDir = fileURLToPath(dir);
        const data = ensureData();
        // 1. Write standalone knowledge.json out of JS bundles + robots.txt
        fs.writeFileSync(path.join(outDir, "knowledge.json"), JSON.stringify(data.knowledge), "utf-8");
        fs.writeFileSync(
          path.join(outDir, "robots.txt"),
          [
            "User-agent: *",
            "Allow: /docs/",
            "Disallow: /docs/vitepress/",
            "Disallow: /docs/vuepress/",
            `Sitemap: ${SITE_ORIGIN}/docs/sitemap-index.xml`,
            "",
          ].join("\n"),
          "utf-8",
        );
        // 2. Copy topic media files from documents/ into dist/_media/
        copyDocMediaToDir(path.join(outDir, "_media"));
        // 3. Emit lightweight legacy .html redirect stubs for key entries and core lessons
        const legacyPaths = new Set([
          "/guide.html",
          "/learn.html",
          "/leetcode/training.html",
          "/frontend/web/html/0x01.html",
          "/interview/web/0x01.html",
          "/programmer/core/algorithm/0x02.search.html",
          "/leetcode/solutions/two-pointer.html",
          "/leetcode/solutions/window-and-prefix.html",
          "/trending/ai/06-agentic-coding/failure-output-driven-ai-coding-drill.html",
          ...lessonPaths.flatMap((track) => track.items.map((item) => item.path)),
        ]);
        for (const logical of legacyPaths) {
          const targetUrl = formatRendererUrl(logical, ASTRO_RENDERER);
          writeRedirectStub(outDir, logical.replace(/^\/+/, ""), targetUrl);
        }
        // Double-suffix HTML tutorial redirects
        writeRedirectStub(
          outDir,
          "frontend/web/html/0x01.html.html",
          formatRendererUrl("/frontend/web/html/0x01.html", ASTRO_RENDERER),
        );
        writeRedirectStub(
          outDir,
          "interview/web/0x01.html.html",
          formatRendererUrl("/interview/web/0x01.html", ASTRO_RENDERER),
        );
      },
    },
  };
}

export default defineConfig({
  site: SITE_ORIGIN,
  base: ASTRO_RENDERER.base,
  publicDir: sharedPublicDir,
  trailingSlash: "always",
  markdown: {
    rehypePlugins: [rehypeNormalizeNumericHeadings],
  },
  integrations: [
    starlight({
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      defaultLocale: "root",
      locales: {
        root: {
          label: "简体中文",
          lang: "zh-CN",
        },
      },
      logo: {
        src: "../shared/public/logo.svg",
      },
      favicon: "/favicon.ico",
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/naijoug/docs",
        },
      ],
      editLink: {
        baseUrl: "https://github.com/naijoug/docs/edit/main/documents/",
      },
      customCss: ["./src/styles/custom.css"],
      routeMiddleware: "./src/starlightRouteData.ts",
      components: {
        Header: "./src/components/Header.astro",
        PageTitle: "./src/components/PageTitle.astro",
        MarkdownContent: "./src/components/MarkdownContent.astro",
        Footer: "./src/components/Footer.astro",
      },
      pagefind: true,
      credits: false,
    }),
    vue({
      appEntrypoint: "/src/vue-app",
    }),
    sitemap(),
    docsSharedDataIntegration(),
  ],
});
