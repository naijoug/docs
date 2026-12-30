# VuePress Renderer

这个目录是文档站的 VuePress + Theme Hope 历史基线对照渲染器，部署在 `/docs/vuepress/` 子路径下（默认主站为 `web/astro/` 的 `/docs/`，完整多版本架构见 [web/README.md](../README.md)）。内容源不在本目录，而是在仓库根目录的 `documents/`。

## Commands

```bash
npx -y pnpm@8.15.9 install --frozen-lockfile
npx -y pnpm@8.15.9 run docs:dev
npx -y pnpm@8.15.9 run docs:build
npx -y pnpm@8.15.9 run docs:clean-dev
```

如果本机默认 pnpm 已是 8，可以把上面的 `npx -y pnpm@8.15.9` 替换为 `pnpm`。

## Layout

- `.vuepress/config.ts`：VuePress 主配置，将 `base` 设为 `/docs/vuepress/`、`public` 指向 `web/shared/public/`，关闭全局 `shouldPrefetch`，注入 `noindex, nofollow` 与指向 Astro 主站的 `canonical`，并在 `onGenerated` 中修补本地搜索 worker 产物以兼容经典 Web Worker 加载。
- `.vuepress/client.ts` 通过 `clientConfigFile` 加载，接入 `web/shared/components/` 并全局注册 `LearningCenter`、`PracticeDeck`、`AlgorithmLab`、`BinarySearchDemo`、`ReadingActions`、`RendererSwitcher`。搜索结果按完整页名、完整小标题、部分页名、其余命中依次显示，组内保留原有排序。
- 公共交互组件与公共静态资源已抽离到 `web/shared/components/` 与 `web/shared/public/`，由三套渲染器共享。
- `.vuepress/theme/`：Theme Hope 导航、侧边栏、插件配置；顶层内容包括 knowledge sections、`awesome/`、`digest/` 与顶栏 `RendererSwitcher`。
- `.vuepress/styles/`：Theme Hope 样式配置，被 `documents/.vuepress/styles` symlink 引用。
- `.vuepress/dist/`、`.vuepress/.temp/`、`.vuepress/.cache/`：生成目录，已被忽略。

脚本必须显式传入 `../../documents --config ./.vuepress/config.ts`，因为 VuePress 2 的 `sourceDir` 由 CLI 参数控制。

## Configuration sources

- 依赖版本以 [package.json](package.json) 和 [pnpm-lock.yaml](pnpm-lock.yaml) 为准。
- 语言和站点 base 在 [.vuepress/config.ts](.vuepress/config.ts)：当前是 `zh-CN` 和 `/docs/vuepress/`。
- 开发服务器以 `documents/` 为根。Vue 和 `vuepress/client-app` 从渲染器的依赖目录解析。验证预览时打开页面并点击链接，确认客户端入口加载成功。
- 站点路径只在 base 声明一次。主题的 hostname 使用 `https://naijoug.github.io`，检查生成的 `robots.txt`、站点地图与页面的 `og:url` 时应只出现一层 `/docs/vuepress/`，页面 `canonical` 统一指向 `/docs/` 主站。
- [.vuepress/theme/theme.ts](.vuepress/theme/theme.ts) 配置 hostname、`docsDir: "documents"`、关闭外部 FontAwesome 自动图标（改由 `.vuepress/client.ts` 使用 `web/shared/icons.ts` 自定义内联 SVG 渲染 `VPIcon`）、`slimsearch` 本地全文搜索（基于 `@vuepress/plugin-slimsearch`，使用站点 `zh-CN` 语言与 `Intl.Segmenter` 分词，构建产物生成 `.vuepress/dist/slimsearch.worker.js`）和 Giscus；Markdown 扩展位于 `markdown` 配置中。
- 代码 tabs、details、include 等内容写法见 [贡献指南](../../CONTRIBUTING.md)。新增依赖某插件的语法前检查实际配置；例如 Mermaid 当前未启用。

## 学习中心与刷题训练

- `documents/learn.md` 加载学习中心（通过全局注册组件渲染，无需页面内 `<script setup>` 路径导入）。首页和“练习”菜单都可进入。知识路线与自测题放在 `web/shared/components/lessons.ts`，按顺序定义先修关系。构建会检查每个目标页面是否存在。
- `documents/leetcode/training.md` 使用 `.vuepress/study-data.ts`（委托给 `web/shared/build/content-data.ts`）在准备阶段从题库生成训练索引。新增题目时，题头、region 和原题链接的编号需一致。新题解以加粗的方法名开头，历史题目在 `web/shared/build/content-data.ts` 中维护分类。训练页的前四批按方法和题号取样，其余保留在进阶组。
- `.vuepress/learning-data.ts` 给文章添加阅读记录和关联阅读。目录、模板和根页面不记录。进度保存在当前浏览器 `localStorage`，三套渲染版本共用同一份规范化后的学习进度；切换域名、端口或浏览器后不会同步。存储受限时界面会提示。
- 问答索引在构建时从已发布文章中提取段落与列表，跳过资源集合、简报、代码块与过短片段。构建时发布为单独的 knowledge.json，首次提问时按需加载，浏览器用中文相邻双字和英文词在标题、章节及正文中检索。显示最多三份原文和出处，不向模型提交问题。搜索结果可能漏掉同义词，也不保证原文仍有效。
- 构建与开发预览需要 Python 3.11+。准备页面时调用 `scripts/check-content-health.py --json` 读取当前内容清单。若编辑过程中新索引没有更新，重新启动预览。生产构建后从仓库根目录执行 `python3 -B scripts/check-built-links.py --report`，会在构建目录写入 link-health.json。CI 和发布工作流都执行这一步。开发预览或没有报告时不宣称链接已通过。

验证时从首页进入学习中心，选择路线、展开答案、标记并刷新。用“错题”与“掌握”确认题库记录独立。问答用“什么是 KV Cache”检查原文与小节链接。动手实验先试窗口大于数组的错误输入，再把窗口设为 3，确认默认数组的最大值输出为 4、5、5、5、6、6。

## Sidebar and navigation

入口是 [.vuepress/theme/sidebar/sidebar.ts](.vuepress/theme/sidebar/sidebar.ts)，各知识分区有独立配置。新增顶层分区时也检查 [.vuepress/theme/navbar.ts](.vuepress/theme/navbar.ts)。

自动结构侧边栏按 `readme → order → filename → title` 排序。当前依赖实现中，正数 `order` 按从小到大排列，先于未设置 order 的页面；负数排在未设置 order 的页面后。避免依赖 `0` 的边界行为。页面的 `index: false` 不进入自动侧边栏，目录隐藏设置使用 `dir.index`。

使用 [Builder](.vuepress/theme/sidebar/builder.ts) 时，目录 link/prefix 保留末尾 `/`：

```typescript
Builder.structure("Section Title", "section/", "section/", "hashtag", true)
Builder.group("Group Title", "group/", [
  Builder.page("Subpage 1", "subpage1/"),
  Builder.page("Subpage 2", "subpage2/"),
], "group/", "hashtag", true)
Builder.page("Page Title", "page/")
```

`children: "structure"` 自动读取文件结构；手动数组需要显式维护条目。自动侧边栏之外，文章内的 README catalog 仍需要同步。

## Verification and maintenance

### 检查全文搜索

用 `docs:dev` 打开文档目录。搜索“进程与线程”，第一项应为同名文章。再搜“手算单核调度”，点击第一条结果应定位到该小节。用正文中的“缺页”确认仍能查到内存管理文章。

开发服务器刚启动时，浏览器可能在 Vite 分析客户端依赖之前直接请求路由表或搜索脚本。除文档根目录外，配置逐个放行生成的 `.vuepress/.temp/internal/routes.js` 和 Slimsearch 的 `dist/worker/dev.js` 真实路径。首次打开页面或搜索失败时先检查这两个请求的响应和开发服务器日志。生产构建使用单独生成的 `slimsearch.worker.js`。

### 核对静态页面和锚点

构建后回到仓库根目录运行 `python3 -B scripts/check-built-links.py`。检查器遍历构建目录中所有 HTML 的链接，解析相对路径、`/docs/` 站内路径和本站完整地址。目录链接要有对应的 `index.html`，HTML 片段要能匹配目标页的 ID 或具名锚点。空地址、缺失文件和缺失锚点会使检查失败。相同错误合并报告，并附来源页。检查器不会请求外站，也不会执行客户端脚本。

目录导航使用末尾带斜杠的路径，例如 `python/`。HTML 教程保留源文件 `0x01.html.md`，通过 permalink 发布到 `/frontend/web/html/0x01.html`，旧的双后缀地址通过 redirectFrom 跳转。调整页面地址时，还要在本地预览中验证菜单、目录页和旧地址。

### 构建和维护

修改导航、排序、主题或特殊渲染语法后运行 `docs:build`，再用 `docs:dev` 检查受影响页面。普通 README 文案改动按根目录 AGENTS.md 的 Markdown 检查即可。只有出现缓存陈旧问题时才用 `docs:clean-dev`。

改动 Vue 依赖解析时，直接查看 `.vuepress/dist/guide.html` 的正文，确认“选择面试方向”等站内链接在静态文件里已生成。再在开发预览中从首页点击“文档目录”，沿“练习”菜单进入面试与 LeetCode，确认题号链接能定位到具体标题。两步分别覆盖静态输出和客户端路由。

只有任务包含依赖升级时才运行 `npx -y pnpm@8.15.9 run docs:update-package`，并审查 package/lockfile 变化。构建产物在 `.vuepress/dist/`；部署 workflow 设置 `NODE_OPTIONS=--max_old_space_size=8192`，并在产物中创建 `.nojekyll`。
