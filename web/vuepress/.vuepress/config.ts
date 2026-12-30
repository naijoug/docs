import { defineUserConfig } from "vuepress";
import { viteBundler } from "@vuepress/bundler-vite";
import { fs, getDirname, path } from "vuepress/utils";
import { canonicalSiteUrl, fileToLogicalPath } from "../../shared/site-meta";
import { preparePractice } from "./study-data.js";
import { learningPages, prepareLearning } from "./learning-data.js";
import theme from "./theme/theme.js";

const __dirname = getDirname(import.meta.url);
const base = "/docs/vuepress/";
const searchWorker = path.resolve(
  __dirname,
  "../node_modules/@vuepress/plugin-slimsearch/dist/worker/dev.js",
);

// @vuepress/plugin-slimsearch@2.0.0-rc.128 emits ESM import/export syntax and an
// unreplaced second __SLIMSEARCH_SORT_STRATEGY__ token inside slimsearch.worker.js,
// while createSearchWorker() loads the production worker as a classic script.
const fixSlimsearchWorkerPlugin = () => ({
  name: "fix-slimsearch-worker",
  async onGenerated(app) {
    const workerPath = app.dir.dest("slimsearch.worker.js");
    if (!(await fs.pathExists(workerPath))) return;

    const original = await fs.readFile(workerPath, "utf-8");
    const patched = original
      .replace(
        /^import\s*\{\s*isPlainObject\s+as\s+(\w+)\s*\}\s*from\s*["']vuepress\/shared["'];?/,
        'const $1=(v)=>Object.prototype.toString.call(v)==="[object Object]";',
      )
      .replaceAll("__SLIMSEARCH_SORT_STRATEGY__", JSON.stringify("max"))
      .replace(/export\s*\{\s*\}\s*;?(\s*\/\/# sourceMappingURL=.*)?\s*$/, "$1");

    if (patched !== original) {
      await fs.writeFile(workerPath, patched, "utf-8");
    }
  },
});

export default defineUserConfig({
  base,
  head: [
    ["link", { rel: "icon", href: `${base}favicon.ico` }],
    ["meta", { name: "robots", content: "noindex, nofollow" }],
  ],
  extendsPage(page) {
    learningPages(page);
    if (page.filePathRelative === "interview/web/0x01.html.md" && !page.frontmatter.permalink) {
      page.frontmatter.permalink = "/interview/web/0x01.html";
      page.frontmatter.redirectFrom = "/interview/web/0x01.html.html";
    }
    // Theme Hope HighlightSection injects highlights[].bgImage / bgImageDark verbatim into CSS
    // without prepending `base`, so normalize root-relative `/assets/` paths here.
    if (page.filePathRelative === "README.md" && Array.isArray(page.frontmatter.highlights)) {
      for (const section of page.frontmatter.highlights as Record<string, unknown>[]) {
        for (const key of ["bgImage", "bgImageDark"]) {
          const val = section[key];
          if (typeof val === "string" && val.startsWith("/") && !val.startsWith(base)) {
            section[key] = base + val.slice(1);
          }
        }
      }
    }
    const logicalPath = page.filePathRelative
      ? fileToLogicalPath(page.filePathRelative)
      : page.path;
    page.frontmatter.head ??= [];
    page.frontmatter.head.push([
      "link",
      { rel: "canonical", href: canonicalSiteUrl(logicalPath) },
    ]);
  },
  async onPrepared(app) {
    await Promise.all([preparePractice(app), prepareLearning(app)]);
  },
  async onGenerated(app) {
    // A separate file keeps the full-text index out of VuePress's module preloads.
    await fs.copyFile(app.dir.temp("knowledge.json"), app.dir.dest("knowledge.json"));
  },
  clientConfigFile: path.resolve(__dirname, "./client.ts"),
  public: path.resolve(__dirname, "../../shared/public"),

  lang: "zh-CN",
  title: "0x00",
  description: "Zero-indexed.",

  bundler: viteBundler({
    viteOptions: {
      server: {
        fs: {
          // A cold browser can request the routes and worker before Vite
          // discovers them through the client import graph.
          allow: [
            ".",
            path.resolve(__dirname, "../../shared"),
            path.resolve(__dirname, ".temp/internal/routes.js"),
            fs.realpathSync(searchWorker),
          ],
        },
      },
      // Keep SSR on the same Vue instance as VuePress's renderToString.
      environments: {
        ssr: {
          build: {
            rollupOptions: { external: ["vue", "vue/server-renderer"] },
          },
        },
      },
      resolve: {
        alias: [
          // Vite serves documents/ outside the renderer's node_modules tree.
          {
            find: /^vuepress\/client-app$/,
            replacement: path.resolve(__dirname, "../node_modules/vuepress/dist/client-app.js"),
          },
          {
            find: /^vue$/,
            replacement: path.resolve(__dirname, "../node_modules/vue/dist/vue.runtime.esm-bundler.js"),
          },
        ],
      },
    },
  }),
  theme,
  plugins: [fixSlimsearchWorkerPlugin()],
  shouldPrefetch: false,
});
