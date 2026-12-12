import { defineUserConfig } from "vuepress";
import { viteBundler } from "@vuepress/bundler-vite";
import { getDirname, path } from "vuepress/utils";
import theme from "./theme/theme.js";

const __dirname = getDirname(import.meta.url);

export default defineUserConfig({
  base: "/docs/",
  public: path.resolve(__dirname, "./public"),

  lang: "zh-CN",
  title: "文档库",
  description: "一个程序员的个人文档库",

  bundler: viteBundler({
    viteOptions: {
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

  // Enable it with pwa
  // shouldPrefetch: false,
});
