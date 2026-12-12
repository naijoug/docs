# 程序员知识库优化计划与验收记录

2026-12-12 · 对应[同类项目调研](../docs/research/README.md) · 调研基线 `bf3635a91`

## 这一轮要解决的问题

一个第一次打开首页的人，能否沿着站内链接学懂一道题、模拟一次面试，或者独立复核一次 AI 改动？一个维护者改了题解，能否在发布前知道其他页面还能否引用它？这两件事决定了本轮的先后顺序。

调研基线有 595 个 Markdown 文件，其中题库和面试合计 111 个。原总目录没有直接列出这两个分区。算法和双指针专题已有 197 处引用，指向 160 个不同片段。已有内容足够设计第一批短路线。保留现有目录结构、VuePress 主题与题库单一来源，减少链接迁移和重复维护。

## 实施顺序

| 阶段 | 依据和取舍 | 交付位置 | 验收标准 |
| --- | --- | --- | --- |
| 1. 让练习可达 | [CS-Notes](../docs/research/005-cs-notes.md) 同时提供路线和学科目录。用一个练习菜单减少顶栏拥挤 | [首页](../documents/README.md)、[总目录](../documents/guide.md)、[顶栏](../web/vuepress/.vuepress/theme/navbar.ts) | 首页打开总目录，顶栏和正文都能进入面试、LeetCode 和 AI 练习 |
| 2. 让题解可复用 | [LeetCode 全解](../docs/research/011-leetcode.md) 按题号定位。本站继续用片段，补齐边界验证 | [题库](../documents/leetcode/problems/README.md)、[检查器](../scripts/check-markdown-proof.py)、[回归测试](../scripts/test-check-markdown-proof.py) | 错号、缺失、重名和未闭合能失败，普通锚点和其他目录不受影响 |
| 3. 让练习有终点 | [Hello 算法](../docs/research/008-hello-algo.md) 的过程图解配合[限时训练](../docs/research/007-tech-interview-handbook.md) | [二分查找](../documents/programmer/core/algorithm/0x02.search.md)、[题库入口](../documents/leetcode/README.md)、[面试入口](../documents/interview/README.md) | 能手推 4 在 1、3、5、7 中的插入位置，能找到第 26、80 题作对照，能按 10 或 45 分钟安排复习 |
| 4. 让审查可重做 | [同输入练习](../docs/research/015-ai-coding-guide-zh.md) 比单独展示一次成功日志更容易复查 | [失败练习](../documents/trending/ai/failure-output-driven-ai-coding-drill.md)、[检查说明](../documents/trending/ai/ai-doc-change-proof-checker.md)、[工具入口](../documents/awesome/ai/coding.md) | 空白临时目录能复现断链与错误片段，修复后通过，离开时不在仓库留下样本 |
| 5. 让资料可回查 | [周刊](../docs/research/009-weekly.md) 保留日期，[Awesome](../docs/research/001-awesome.md) 保留选择理由 | [摘要目录](../documents/digest/README.md)、[5 月 9 日](../documents/digest/daily/2026-05-09.md)、[模型资料](../documents/awesome/ai/llms.md) | 五条摘要均可回到原文，系统卡和首期摘要相互可达，未出刊的周期有明确状态 |

## 实施时发现的差异

| 对照位置 | 基线现象 | 处理 |
| --- | --- | --- |
| 首页按钮与构建产物 | 按钮使用 `./guide/`，构建落在 `guide.html` | 首页和练习菜单统一指向实际文件 |
| [侧栏](../web/vuepress/.vuepress/theme/sidebar/leetcode.ts)与[解题专题](../documents/leetcode/solutions/README.md) | 导航显示 Soltuions，页标题为 Solutions | 改显示文字，保留原路径 |
| [树](../documents/programmer/core/data-structure/0x07.tree.md)与[第 429 题](../documents/leetcode/problems/0x0400.md) | 请求 0429，起始编号却是 0000 | 将开始标记改成 0429 |
| [数学](../documents/programmer/core/algorithm/0x09.math.md)与[第 1201 题](../documents/leetcode/problems/0x1200.md) | 结束编号为 1237，题目链接缺右方括号 | 结束标记改成 1201，补齐链接 |
| [栈](../documents/programmer/core/data-structure/0x03.stack.md)与[最小栈](../documents/leetcode/problems/LCR.md) | 147 以 0000 结尾 | 结束标记改成 147 |
| [第 134 题](../documents/leetcode/problems/0x0100.md)、[第 407 题](../documents/leetcode/problems/0x0400.md)、[第 2016 题](../documents/leetcode/problems/0x2000.md) | 结束编号依次为 0124、0410、2000 | 分别校准为 0134、0407、2016。检查题库本身可提前发现尚未被引用的问题 |

检查器扩展前只查文件，调研中的漏检演示因此需要调整。现在让读者修复两类结构错误后，再判断题意是否正确。自动检查仅覆盖题库约定的平级片段，无法判断算法正确性。对应说明同步写入[贡献指南](../CONTRIBUTING.md)。

### 页面验证中追加的修复

1. [开发预览说明](../web/vuepress/README.md)给出的启动命令可以启动服务，但首页首次加载时找不到 `vuepress/client-app`，返回 500。在[渲染配置](../web/vuepress/.vuepress/config.ts)中将客户端入口解析到现有依赖，保持内容目录与渲染工程分离。
2. [总目录](../documents/guide.md)使用了运行时未注册的 HopeIcon，开发预览提示组件无法解析。改为普通文字链接，去掉对该组件的依赖。
3. [总目录](../documents/guide.md)、[题库](../documents/leetcode/README.md)等页面的站内链接在开发模式有内容，第一次生产构建却在表格中留下空注释。[Vite 配置](../web/vuepress/.vuepress/config.ts)将 Vue 和服务端渲染入口从 SSR 包中排除，让渲染过程使用同一个 Vue 运行时。重新构建后，静态 HTML 直接包含链接文字和目标。
4. [主题](../web/vuepress/.vuepress/theme/theme.ts)的 hostname 与[配置](../web/vuepress/.vuepress/config.ts)的 base 都带有 `/docs`，导致分享元数据和 robots.txt 出现 `/docs/docs/`。将路径只留在 base，产物中的分享地址与站点地图统一使用一层 `/docs/`。

## 验收记录

- 在修复内容前，用新规则扫描题库、解题专题与基础算法，报告 6 处片段错配及 3 个关联引用，合计 9 条诊断。修复后运行 `python3 scripts/test-check-markdown-proof.py`，32 项回归通过。
- `python3 scripts/check-markdown-proof.py documents` 覆盖工作区 597 个文件，包含两篇已有未跟踪的文章。提交范围独立选取，不提交这些文章。
- 在仓库根目录执行练习中的完整命令，第一次给出 `guide.md:1` 的断链和 `guide.md:2` 的编号错配，修复后检查通过。
- 在 `web/vuepress/` 使用 Node 20 和 pnpm 8.15.9，执行 `npx -y pnpm@8.15.9 run docs:build` 生成 600 页。抽查 14 个静态页面，核对 4 个题号锚点、5 个摘要来源、分享元数据、robots.txt 和 sitemap.xml。构建提示浏览器数据较旧，本轮保留锁定依赖。
- 使用 `docs:dev` 在本机预览首页、总目录、面试、题库、二分查找、AI 练习、摘要和模型资料，并检查树、数学、栈三个专题已显示原先缺失的题目。未推送、部署或验证远端 CI。

## 后续维护

新增题目时，从一道已有题的片段结构开始。录入后先检查题库文件，再检查使用它的专题。调整编号或移除题目要跑全量检查，避免只看源文件漏掉旧引用。

新增学习路线时，先写一句读者最后要回答的问题，再选两到三个已有页面，给出一个能暴露误解的反例。若引入第二份同题代码，先判断能否共用现有片段。新增摘要时同步维护日期、来源与上级目录，长期资源只留一份解释。

本轮不引入进度账户、额外数据库或自动出刊任务。真实读者能否独立完成练习、间隔一月后能否找回材料，需要后续使用反馈。技术验收与这些长期效果分开记录。
