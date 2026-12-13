# naijoug/docs 评审与 GitHub 同类项目调研

2026-12-12 · 15 个公开项目 · 初评基线 `bf3635a91` · 本轮对照 `1185f886d`

**下一步最值得验证的是，读者做完一道练习，能否发现自己做错了哪一步，并在下一题改正。** 本站已有按目标进入的[三天路线](../../documents/guide.md)、交互演示和题解复用。建议从第 26、80 题开始，把练习目标、作答证据和下一次复习连起来。两题共用一组输入，只改变允许保留的次数，容易判断读者理解了规则还是记住了答案。

[检索 15 个仓库的文档与附件](official-docs.html) · [按功能找项目](#按功能找项目) · [本站的技术架构与下一步](#本站的技术架构与下一步) · [初评存档](#初评存档)

索引可在本机浏览器直接打开，按项目、格式、标题和路径筛选，点结果进入原提交。GitHub 文件页只显示源文件时，将 HTML 下载后打开。每篇分为使用方式、功能实例、公开实现、本站试验和验收。文中的公开页面说明可见入口，源码说明该提交如何处理数据，本站试验属于建议。三者的证据范围不同。

## 按功能找项目

| 想设计的功能 | 先理解用户如何操作 | 再看实现和代价 |
| --- | --- | --- |
| 选方向、排学习顺序 | [CS-Notes](005-cs-notes.md)按起点分流，[JavaGuide](006-javaguide.md)按周期裁剪 | [roadmap.sh](003-developer-roadmap.md)用节点 ID 关联资料。只有路线出现大量交叉和更名时，才需要处理图和同步 |
| 保存进度、安排复习 | [Coding Interview University](004-coding-interview-university.md)用个人副本，[面试手册](007-tech-interview-handbook.md)按时间分配训练 | [CS-Notes](005-cs-notes.md)在本机保存阅读与学习记录，面试手册的独立社区模块另有用户题集。是否要跨设备决定存储成本 |
| 讲懂一道题、检查结果 | [Hello 算法](008-hello-algo.md)给过程，[LeetCode 全解](011-leetcode.md)给反例和代码 | 图解步骤、可运行函数、页面片段分别需要核对。题号相同也要先区分题集 |
| 训练架构决策 | [System Design Primer](002-system-design-primer.md)先做整体方案，[advanced-java](010-advanced-java.md)改变一个故障条件 | 先保存原假设，再让人解释哪一步需要修改。可先用静态分支和折叠答案 |
| 选工具并验证 AI 的交付 | [鱼皮 AI 指南](012-ai-guide.md)串起调研、需求和项目，[老金教程](015-ai-coding-guide-zh.md)用固定输入复核 | 工具介绍需要版本记录，评分依赖样本和预期值。更换工具时可以沿用同一练习 |
| 让旧内容可回查 | [周刊](009-weekly.md)按时间找原文，[Awesome](001-awesome.md)按主题筛选 | 一条资源保留首次收录和复核日期，历史判断与长期推荐分开更新 |
| 管理长系列和版本 | [fullstack-tutorial](014-fullstack-tutorial.md)展示覆盖范围，[Halfrost-Field](013-halfrost-field.md)按项目与版本追源码 | 目录显示可读状态，正文同时固定文章版本和被解释的代码版本。目录不等于发布清单 |

## Stars 排名与横向功能对比

点项目名查看逐项分析，点 Stars 查看 GitHub 原仓库。前三位分别解决资源筛选、系统设计和职业路线问题，综合知识库可重点看 005、006、013、014。排名仅在本次样本内有效。

| 排名 | 项目分析 | Stars | 主要用途 | 读者如何进入 | 能带走什么 | 公开实现与边界 |
| ---: | --- | ---: | --- | --- | --- | --- |
| 001 | [Awesome](001-awesome.md) | [551,328](https://github.com/sindresorhus/awesome) | 资源策展 | 主题 → 专项清单 | 筛出候选资源 | Markdown 分级索引，PR 脚本对候选仓库运行 awesome-lint |
| 002 | [System Design Primer](002-system-design-primer.md) | [380,108](https://github.com/donnemartin/system-design-primer) | 系统设计 | 场景 → 约束 → 组件 | 方案、估算与取舍 | Markdown、Notebook 和 Anki 卡组，Pandoc 生成离线书 |
| 003 | [developer-roadmap（roadmap.sh）](003-developer-roadmap.md) | [373,722](https://github.com/nilbuild/developer-roadmap) | 职业路线 | 目标岗位 → 交互节点 | 选定下一项技能 | 节点 ID 关联 Markdown，脚本双向同步站点数据 |
| 004 | [Coding Interview University](004-coding-interview-university.md) | [365,660](https://github.com/jwasham/coding-interview-university) | 自学计划 | 必修清单 → 可选扩展 | 个人学习进度记录 | 个人副本存进度，定时检查主清单外链 |
| 005 | [CS-Notes](005-cs-notes.md) | [186,699](https://github.com/CyC2018/CS-Notes) | 综合知识库 | 读者起点 → 每日任务 | 问答与动手练习 | Python 与 Node 构建静态笔记，浏览器搜索与续读，学习站另行接入 |
| 006 | [JavaGuide](006-javaguide.md) | [159,859](https://github.com/Snailclimb/JavaGuide) | 后端知识库 | 备考时长 → 分阶段计划 | 项目讲解与自测结果 | VuePress 与 Hope 组织内容，DocSearch 索引按章节生成 |
| 007 | [Tech Interview Handbook](007-tech-interview-handbook.md) | [143,936](https://github.com/yangshun/tech-interview-handbook) | 面试训练 | 剩余时间 → 题目优先级 | 按周练习表与面试准备 | Docusaurus 手册、独立题单工具和 tRPC 社区模块 |
| 008 | [Hello 算法](008-hello-algo.md) | [133,239](https://github.com/krahets/hello-algo) | 算法教材 | 概念 → 图解 → 代码 | 手推过程与可运行示例 | MkDocs Material 组织分步 SVG，各语言示例独立检查 |
| 009 | [科技爱好者周刊](009-weekly.md) | [109,776](https://github.com/ruanyf/weekly) | 周期内容 | 年月 → 期号 → 选题 | 当期判断与可追溯来源 | 期号文件、年月索引和专题清单，未见分发服务源码 |
| 010 | [advanced-java](010-advanced-java.md) | [79,199](https://github.com/doocs/advanced-java) | 架构问答 | 组件 → 故障 → 追问 | 带条件的面试回答 | VitePress 静态问答、本地搜索和 GitHub Pages |
| 011 | [LeetCode 全解](011-leetcode.md) | [36,812](https://github.com/doocs/leetcode) | 多语言题库 | 题号或专题 → 单题 | 思路、反例和多语言实现 | 主分支存题，docs 分支生成双语 MkDocs 站点，Worker 处理搜索索引 |
| 012 | [鱼皮 AI 指南](012-ai-guide.md) | [22,834](https://github.com/liyupi/ai-guide) | AI 导航与教程 | 经验分流 → 工具 → 项目 | 首个作品或旧项目改造 | VuePress 静态发布，另向导航后台发送文件变化 |
| 013 | [Halfrost-Field](013-halfrost-field.md) | [13,274](https://github.com/halfrost/Halfrost-Field) | 个人工程笔记 | 项目与版本 → 调用链 | 可回查的源码解释 | 中英文源码档案独立于 Hugo 博客内容目录 |
| 014 | [fullstack-tutorial](014-fullstack-tutorial.md) | [11,693](https://github.com/frank-lam/fullstack-tutorial) | 综合知识库 | 技术版图 → 分科笔记 | 学习范围与待补清单 | Docsify 在浏览器加载笔记，脚本重组静态资源 |
| 015 | [老金的 AI 编程与办公教程](015-ai-coding-guide-zh.md) | [6,622](https://github.com/KimYx0207/AI-Coding-Guide-Zh) | AI 实操与验证 | 任务 → 样本 → 复核 | 原始记录、改动与测试结果 | Markdown 教程与离线样本，Node.js 对比答案，跨平台自检 |

## 本站的技术架构与下一步

### 先看当前已经完成的部分

| 层次 | 当前实现与数据流 | 继续设计时要保留的能力 |
| --- | --- | --- |
| 入口和内容 | [顶栏](../../web/vuepress/.vuepress/theme/navbar.ts)与[总目录](../../documents/guide.md)已能进入面试和题库。路线按 10、15、30 分钟组织，题库和面试区也能独立使用 | 目录、学习计划、限时任务可以引用同一正文 |
| 渲染与演示 | [VuePress 与 Vite](../../web/vuepress/.vuepress/config.ts)加载[主题配置](../../web/vuepress/.vuepress/theme/theme.ts)。[双指针](../../documents/leetcode/solutions/two-pointer.md)按片段嵌入原题，[二分组件](../../web/vuepress/.vuepress/components/BinarySearchDemo.vue)根据目标和区间生成轨迹 | 同一轨迹可前后跳转，改目标时从第一步开始。演示页当前步数与学习完成状态要分开 |
| 检查与发布 | [PR 工作流](../../.github/workflows/verify-docs.yml)运行检查，[文档检查器](../../scripts/check-markdown-proof.py)解析题库片段，[发布流程](../../.github/workflows/deploy-docs.yml)在 main 推送后构建 | 已核对初评的 0407、0429、1201、LCR 147 四组起止编号均配对，[侧栏](../../web/vuepress/.vuepress/theme/sidebar/leetcode.ts)也已写作 Solutions |
| 实践和维护 | [系统设计](../../documents/backend/service/share-snippet.md)已有到期案例，[AI 练习](../../documents/trending/ai/failure-output-driven-ai-coding-drill.md)已有可重复的断链与错号样本，[日报](../../documents/digest/daily/2026-05-09.md)与[长期资料](../../documents/awesome/ai/llms.md)已有互链 | 新功能应复用现有样本和入口，把维护成本放在关系与核对上 |

### 一次实测揭示的功能缺口

在临时目录复制[现有题库文件](../../documents/leetcode/problems/0x0000.md)，新建两行练习页。第一行始终写“练习第 26 题”，第二行嵌入同一个题库文件，依次替换请求的片段名。用当前检查器的 `--root` 指向临时目录，只检查练习页。

| 请求编号 | 实际结果 | 可以得出的结论 |
| --- | --- | --- |
| `0026` | 退出 0 | 请求的片段存在，且与本题目标一致 |
| `0080` | 退出 0 | 合法引用可以选错题。结构检查不会从自然语言推断目标 |
| `not-a-region` | 退出 1，定位到第 2 行 | 缺失编号已能被发现 |

[当前说明](../../documents/trending/ai/ai-doc-change-proof-checker.md)限定了结构检查范围。建议让作者显式写下预期题号，再比对实际引用。若预期和实际都由同一个错误编号生成，两者永远相符，测试也就失去了意义。

### 可直接用于功能评审的方案

以下为建议设计，还没有改动站点。第一版只验证一个题组，允许读者用纸笔或个人笔记完成。

| 顺序 | 读者操作和界面反馈 | 最少保存什么 | 通过条件与失败处理 |
| --- | --- | --- | --- |
| 1 · 核对题目 | 从 15 分钟练习或 45 分钟模拟进入第 26 题，先看到“每个数最多一次” | 练习 ID、预期题集与题号、独立的源文件和片段引用 | 两处入口到同一题。把源引用故意切成 0080 时，核对结果必须同时指出预期 0026、实际 0080 和入口位置 |
| 2 · 先答后对照 | 用同一数组预测两个有效前缀，展开答案后指出第一次分歧 | 样本版本、预测、第一次分歧、读者解释 | 对 `[1,1,1,2,2,3]`，两个前缀分别为 `[1,2,3]` 与 `[1,1,2,2,3]`，分歧在下标 1。只写长度时继续追问写入条件 |
| 3 · 按错因复习 | 没发现分歧就回到第二个 1。答对后换成无序输入 `[1,2,1]` | 上次尝试、错因、下次入口，独立于文章阅读位置 | 能解释有序条件为何重要。换题或换样本时保留旧记录，不能自动算新版本已完成 |
| 4 · 迁移到其他主题 | 在分享服务里改变过期时刻，在 AI 审查里换成合法错题 | 原判断、变化条件、新结论和证据链接 | 同伴能复现变化。证据缺失时标为待复核，允许重新作答 |

**建议的实现边界**　内容层仍由 Markdown 保存题解与解释。构建阶段从路线读取预期题号、解析实际目标、核对片段和标题，输出可定位的问题清单。浏览器组件负责演示和反馈，首次试验无需账号。若读者确实需要续练，再按练习 ID 与版本保存本地记录，提供清除与导出。需要多人互评或跨设备同步时才设计账户、权限和冲突处理。没有完成率或留存数据，以上优先级按验证成本和已有内容可复用程度安排。

## 初评存档

> 以下四节保留 `bf3635a91` 时的判断和行号，供回溯问题来源。相对链接打开的是当前文件，历史内容见[初评时的仓库](https://github.com/naijoug/docs/tree/bf3635a91382bb670e6affd88ae75161d33aa005)。所列错配、导航和练习状态已经变化，当前情况见上文。

[项目首页](../../documents/README.md)把个人文档库作为第一定位。[主题配置](../../web/vuepress/.vuepress/theme/theme.ts)支持代码标签、题解片段引用和 Giscus 评论。[PR 检查](../../.github/workflows/verify-docs.yml)负责文档与目录校验，[发布流程](../../.github/workflows/deploy-docs.yml)在推送到 main 后构建站点。这些能力让它既能作为个人查阅库，也有条件让外部读者跟着练习。

按该提交的 Git 文件树统计，`documents/` 内有 **595 个 Markdown 文件**，其中前端 100、编程 87、程序员基础 61、LeetCode 64、面试 47、Awesome 38、Digest 5。热门技术共 131 个，其中 AI 占 110 个。文件数包含目录页、模板和占位文件，不能直接当作文章或题目数。

### 1. 先让读者找到已有内容

[总目录](../../documents/guide.md)和[顶栏配置](../../web/vuepress/.vuepress/theme/navbar.ts)都列出七个一级分类，未直接列出面试与 LeetCode。[侧栏配置](../../web/vuepress/.vuepress/theme/sidebar/sidebar.ts)已给二者分别注册入口。两区合计 **111 个文件**，[面试首页](../../documents/interview/README.md)和[题库首页](../../documents/leetcode/README.md)的正文却都以外部推荐为主，没有指向内部子页的行内 Markdown 链接。这说明从目录进入练习的路径不够直接，不能据此断言页面无法访问。

一个可立即试读的顺序是[搜索算法](../../documents/programmer/core/algorithm/0x02.search.md) → [第 704 题](../../documents/leetcode/problems/0x0700.md) → [第 35 题](../../documents/leetcode/problems/0x0000.md)。先解释二分查找何时停止，再比较“未命中返回 -1”和“返回插入位置”。判断路线是否有用，只需看读者能否解释同一次未命中为什么有两个不同答案。

### 2. 题解复用已经有规模，片段编号需要单独检查

在 `documents/programmer/core/` 与 `documents/leetcode/solutions/` 中，197 处题解引用指向 160 个不同的“文件与片段编号”组合。例如第 268 题同时出现在[位运算](../../documents/programmer/core/algorithm/0x00.bit.md)、[数学](../../documents/programmer/core/algorithm/0x09.math.md)、[数组](../../documents/programmer/core/data-structure/0x02.array.md)和[哈希表](../../documents/programmer/core/data-structure/0x08.hash-table.md)里。继续保留一份题解，可以减少多处修改答案的成本。

逐个对照这些引用的起止标记，发现三处编号错配。另在同一源文件看到一处未计入这 160 个目标的错配。

| 引用或题目 | 题库位置（基线行号） | 观察到的标记 | 建议核对 |
| --- | --- | --- | --- |
| [树，第 26 行](../../documents/programmer/core/data-structure/0x07.tree.md) 请求 0429 | [0x0400.md](../../documents/leetcode/problems/0x0400.md) 第 156、211 行 | 0000 → 0429 | 起始编号应与第 429 题一致 |
| [数学，第 75 行](../../documents/programmer/core/algorithm/0x09.math.md) 请求 1201 | [0x1200.md](../../documents/leetcode/problems/0x1200.md) 第 25、54 行 | 1201 → 1237 | 结束编号应为 1201。第 27 行的题目链接也缺少右方括号 |
| [栈，第 24 行](../../documents/programmer/core/data-structure/0x03.stack.md) 请求 LCR 147 | [LCR.md](../../documents/leetcode/problems/LCR.md) 第 142、193 行 | 147 → 0000 | 结束编号应为 147 |
| 同文件额外发现的第 407 题 | [0x0400.md](../../documents/leetcode/problems/0x0400.md) 第 25、56 行 | 0407 → 0410 | 结束编号应为 0407，第 410 题另有独立片段 |

当时[检查器](https://github.com/naijoug/docs/blob/bf3635a91382bb670e6affd88ae75161d33aa005/scripts/check-markdown-proof.py)的 `normalize_include_target` 在检查路径时会去掉井号后的部分，[检查器说明](https://github.com/naijoug/docs/blob/bf3635a91382bb670e6affd88ae75161d33aa005/documents/trending/ai/ai-doc-change-proof-checker.md)也明确写出了此限制。文件存在无法保证片段按预期嵌入。以上为静态核对结果，未修改题库或验证浏览器中的实际表现。当时另有一处侧栏文字 [Soltuions](https://github.com/naijoug/docs/blob/bf3635a91382bb670e6affd88ae75161d33aa005/web/vuepress/.vuepress/theme/sidebar/leetcode.ts) 与页面标题 [Solutions](../../documents/leetcode/solutions/README.md) 拼写不同，链接路径本身为 `solutions/`。

### 3. 把 AI 审查材料变成一次能独立完成的练习

[AI 目录](../../documents/trending/ai/README.md)已有按审查任务组织的路径。[断链练习](../../documents/trending/ai/failure-output-driven-ai-coding-drill.md)展示了失败输出，[样板报告](../../documents/trending/ai/ai-coding-audit-mock-report.md)展示了交付形式，[PR 模板](../../.github/pull_request_template.md)要求记录验证范围。与同类教程相比，本站可以让学习者同时扮演修改者和复核者。

最小练习可以直接取材于上面的发现。给读者一个文件不存在的例子，再给一个文件存在但片段编号错误的例子。要求先预测检查结果，再解释漏检原因，最后提交带有行号、差异和未验证项的短报告。完成标准是另一人能按报告重现判断。

### 4. 给资源和摘要不同的维护方式

[Awesome](../../documents/awesome/README.md) 已分为七类，适合按场景比较工具。[Digest](../../documents/digest/README.md) 已有日、周、月入口，当前只有[每日热点](../../documents/digest/daily/README.md)列出一期正文。适合先给这一期补直接来源，再把仍有长期价值的条目放入专题清单。当前样本不足以判断持续更新能力或读者留存。

## 样本与复核方法

- **选择范围**　从本站已引用的仓库出发，在 GitHub 搜索“计算机基础 面试”“程序员 学习 知识”“developer roadmap”“programming interview”“AI coding guide”等关键词，补充个人技术笔记、资源策展和周刊样本。保留有公开内容，且与本站至少一个核心读者任务重合的仓库。纯建站框架、空白主题和通用笔记软件不参与排名。
- **数据来源**　2026-12-12 逐仓读取 GitHub REST API 的 `stargazers_count`，按整数降序编号。可用 `gh api repos/CyC2018/CS-Notes --jq .stargazers_count` 查询当前值，其他仓库替换所有者和仓库名即可。Stars 会变化，提交链接只固定内容版本。榜单体现样本关注度，不能直接推断教学质量或活跃用户数。
- **全量索引**　以原 15 篇引用的 40 位提交为准，按 Git 文件树遍历 71,484 个路径。读取 24,434 个 `.md`、1 个 `.markdown` 和 42 个 `.ipynb`，按 Git blob 哈希核对文件内容，提取标题和路径。另收录 45 个 PDF、卡组、思维导图、图表、电子书或 CSV 附件路径。索引包含翻译、归档、示例和仓库自带的依赖说明，不以文件数估计课程数。011 另查建站分支，未重复计入主样本。
- **精读和复现**　分篇引用对应的功能说明、案例、配置、脚本或组件。008 实测两种查找函数，011 检查主线双语题解并运行单题反例，015 运行离线自检和预期失败用例。其他实现以静态核查为主。全量索引不代表逐篇人工审阅，未逐项体验登录后功能、执行全部代码或核实第三方链接所指的所有内容。
- **范围限制**　“官方”指项目维护者公开提供的仓库与关联站点。社区文章不代表其介绍的每个工具厂商的承诺。对没有公开后台的项目，只说明可观察到的输入、输出和接口。独立网站的非仓库页面、私有课程、外部平台内容和全部历史版本未纳入全量文件索引。
- **本地基线**　文件计数取自 `git ls-tree -r --name-only -z bf3635a91 documents/` 中以 `.md` 结尾的路径。题解统计限定在上述两处目录，对引用的文件名和片段编号去重后，比对开始标记及其后第一个结束标记。未将未提交文章纳入统计。本文位于仓库研究目录，未接入站点发布源。
