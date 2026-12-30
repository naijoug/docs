# Web Renderers

仓库使用单一内容源 [documents/](../documents/)，由 `web/` 下的三套独立静态渲染器并行构建并拼装发布到同一个 GitHub Pages 站点（`https://naijoug.github.io/docs/`）。主站默认直接展示 Astro 版本，界面中不暴露其他渲染器入口；`/docs/vitepress/` 与 `/docs/vuepress/` 作为静默对照路由通过 URL 直接访问。

## Layout

| 目录 | 角色 | URL `base` | 搜索方案 | 说明 |
| --- | --- | --- | --- | --- |
| `web/shared/` | 共享源码层（无独立 `node_modules`） | — | — | 7 个公共 Vue 3 交互组件、自定义几何图标库、统一导航与侧栏描述、学习/题库/健康数据生成、`@include` 解析器与公共静态资源 `public/` |
| `web/astro/` | **默认主站**（Astro 5 + Starlight + `@astrojs/vue`） | `/docs/` | Pagefind（分片中文索引） | 零默认水合 JS、局部 Vue Island、保留旧 `.html` 入口兼容跳转、承担 SEO 主收录与 `sitemap-index.xml` |
| `web/vitepress/` | 对照版本（VitePress 1.x + Vue 3） | `/docs/vitepress/` | MiniSearch + `Intl.Segmenter` | 轻量 Vue 3 正式版、`metaChunk: true`、注入 `noindex` 与指向主站的 `canonical` |
| `web/vuepress/` | 历史基线对照版本（VuePress 2 + Theme Hope） | `/docs/vuepress/` | Slimsearch | 完整保留原 Theme Hope 渲染体验，详见 [VuePress 说明](vuepress/README.md)；注入 `noindex` 与 `canonical` |
| `web/dist/` | 本地/CI 拼装输出目录（已忽略） | `/docs/` | — | 由 [scripts/assemble-site.py](../scripts/assemble-site.py) 合并三套产物生成 |

各渲染器保持独立的 `package.json` 与 `pnpm-lock.yaml`，避免三套框架之间的 Vite / Rollup / Vue 版本提升冲突。

## Commands

### 开发预览

```bash
# Astro 默认主站（/docs/）
cd web/astro && pnpm install --frozen-lockfile && pnpm run dev

# VitePress 对照版本（/docs/vitepress/）
cd web/vitepress && pnpm install --frozen-lockfile && pnpm run docs:dev

# VuePress 历史基线版本（/docs/vuepress/）
cd web/vuepress && npx -y pnpm@8.15.9 install --frozen-lockfile && npx -y pnpm@8.15.9 run docs:dev
```

### 全量构建、拼装与跨站校验

```bash
(cd web/astro && pnpm run build)
(cd web/vitepress && NODE_OPTIONS=--max_old_space_size=4096 pnpm run docs:build)
(cd web/vuepress && NODE_OPTIONS=--max_old_space_size=8192 npx -y pnpm@8.15.9 run docs:build)
python3 -B scripts/assemble-site.py --verify
```

`scripts/assemble-site.py --verify` 会将三套产物合并到 `web/dist/`（含 `.nojekyll`），逐站校验链接并写入 `link-health.json`，再对整个拼装站点执行无豁免全量跨版本链接检查与冒烟校验。

### 本地预览合并后的多版本站点

```bash
# 将 web/dist 挂载到 /docs/ 前缀预览三套版本互切
python3 - <<'PY'
import http.server, os, pathlib, shutil, tempfile
tmp = pathlib.Path(tempfile.mkdtemp())
os.symlink(pathlib.Path("web/dist").resolve(), tmp / "docs")
os.chdir(tmp)
print("Preview: http://127.0.0.1:4173/docs/")
http.server.ThreadingHTTPServer(("127.0.0.1", 4173), http.server.SimpleHTTPRequestHandler).serve_forever()
PY
```

## 跨版本状态与部署说明

- **本机复习与刷题进度互通**：`web/shared/components/study.ts` 规范化文章路径 key（向后兼容旧 `.html` key），三套版本同在 `https://naijoug.github.io` 域名下共用同一份 `localStorage` 进度。
- **GitHub Pages 发布**：[.github/workflows/deploy-docs.yml](../.github/workflows/deploy-docs.yml) 通过三个并行 job 构建三套站点，拼装校验后使用官方 `actions/upload-pages-artifact` + `actions/deploy-pages` 发布（不向 `gh-pages` 分支累加历史体积）。首次切换需确认 GitHub 仓库 `Settings -> Pages -> Source` 已设为 **GitHub Actions**。
