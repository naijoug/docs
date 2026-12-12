# naijoug/docs 评审与 GitHub 同类项目调研

2026-12-12 · 15 个公开仓库 · 以本地提交 `bf3635a91` 为比较基线

**最值得先借鉴的是 [CS-Notes](005-cs-notes.md) 的双入口。** 保留按学科查资料的方式，再让带着任务来的人直接进入练习。本站已经有成组的基础笔记、题解和面试问答，读者从总目录出发却很难看出它们可以一起用。

按目标读这份调研，可以从三组对照开始。

- **准备面试**　[CS-Notes](005-cs-notes.md) 决定先读什么，[Tech Interview Handbook](007-tech-interview-handbook.md) 决定时间有限时删掉什么。
- **学懂并做对一道题**　[Hello 算法](008-hello-algo.md) 解释过程，[LeetCode 全解](011-leetcode.md) 用单题、反例和多语言实现核对结果。
- **审查 AI 写的改动**　[鱼皮 AI 指南](012-ai-guide.md) 帮助选择起点，[老金的教程](015-ai-coding-guide-zh.md) 提供可重复操作的输入。本站可以再接上已有的 PR 模板和检查脚本，让读者留下能复核的结果。

## Stars 排名与横向功能对比

点项目名查看逐项分析，点 Stars 查看 GitHub 原仓库。前三位分别解决资源筛选、系统设计和职业路线问题，综合知识库可重点看 005、006、013、014。排名仅在本次样本内有效。

| 排名 | 项目分析 | Stars | 主要用途 | 读者如何进入 | 能带走什么 | 本站可借鉴 |
| ---: | --- | ---: | --- | --- | --- | --- |
| 001 | [Awesome](001-awesome.md) | [551,328](https://github.com/sindresorhus/awesome) | 资源策展 | 主题 → 专项清单 | 筛出候选资源 | 补选用理由与去重规则 |
| 002 | [System Design Primer](002-system-design-primer.md) | [380,108](https://github.com/donnemartin/system-design-primer) | 系统设计 | 场景 → 约束 → 组件 | 方案、估算与取舍 | 用一道题串联后端笔记 |
| 003 | [developer-roadmap（roadmap.sh）](003-developer-roadmap.md) | [373,722](https://github.com/nilbuild/developer-roadmap) | 职业路线 | 目标岗位 → 交互节点 | 选定下一项技能 | 先用文本验证路线 |
| 004 | [Coding Interview University](004-coding-interview-university.md) | [365,660](https://github.com/jwasham/coding-interview-university) | 自学计划 | 必修清单 → 可选扩展 | 个人学习进度记录 | 区分必做与延伸 |
| 005 | [CS-Notes](005-cs-notes.md) | [186,699](https://github.com/CyC2018/CS-Notes) | 综合知识库 | 读者起点 → 每日任务 | 问答与动手练习 | 给现有笔记加任务入口 |
| 006 | [JavaGuide](006-javaguide.md) | [159,859](https://github.com/Snailclimb/JavaGuide) | 后端知识库 | 备考时长 → 分阶段计划 | 项目讲解与自测结果 | 同一主题提供两种深度 |
| 007 | [Tech Interview Handbook](007-tech-interview-handbook.md) | [143,936](https://github.com/yangshun/tech-interview-handbook) | 面试训练 | 剩余时间 → 题目优先级 | 按周练习表与面试准备 | 让题单适应时间预算 |
| 008 | [Hello 算法](008-hello-algo.md) | [133,239](https://github.com/krahets/hello-algo) | 算法教材 | 概念 → 图解 → 代码 | 手推过程与可运行示例 | 先讲边界再对照实现 |
| 009 | [科技爱好者周刊](009-weekly.md) | [109,776](https://github.com/ruanyf/weekly) | 周期内容 | 年月 → 期号 → 选题 | 当期判断与可追溯来源 | 先让单期内容可回查 |
| 010 | [advanced-java](010-advanced-java.md) | [79,199](https://github.com/doocs/advanced-java) | 架构问答 | 组件 → 故障 → 追问 | 带条件的面试回答 | 给概念题增加反例 |
| 011 | [LeetCode 全解](011-leetcode.md) | [36,812](https://github.com/doocs/leetcode) | 多语言题库 | 题号或专题 → 单题 | 思路、反例和多语言实现 | 保留单一来源并核对片段 |
| 012 | [鱼皮 AI 指南](012-ai-guide.md) | [22,834](https://github.com/liyupi/ai-guide) | AI 导航与教程 | 经验分流 → 工具 → 项目 | 首个作品或旧项目改造 | 连接资源、练习与审查 |
| 013 | [Halfrost-Field](013-halfrost-field.md) | [13,274](https://github.com/halfrost/Halfrost-Field) | 个人工程笔记 | 项目与版本 → 调用链 | 可回查的源码解释 | 在系列首页写清版本与问题 |
| 014 | [fullstack-tutorial](014-fullstack-tutorial.md) | [11,693](https://github.com/frank-lam/fullstack-tutorial) | 综合知识库 | 技术版图 → 分科笔记 | 学习范围与待补清单 | 区分已有内容与计划 |
| 015 | [老金的 AI 编程与办公教程](015-ai-coding-guide-zh.md) | [6,622](https://github.com/KimYx0207/AI-Coding-Guide-Zh) | AI 实操与验证 | 任务 → 样本 → 复核 | 原始记录、改动与测试结果 | 给审查流程配可重做练习 |

## 当前项目评审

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

[检查器](../../scripts/check-markdown-proof.py)的 `normalize_include_target` 在检查路径时会去掉井号后的部分，[检查器说明](../../documents/trending/ai/ai-doc-change-proof-checker.md)也明确写出了此限制。文件存在无法保证片段按预期嵌入。以上为静态核对结果，未修改题库或验证浏览器中的实际表现。另有一处侧栏文字 [Soltuions](../../web/vuepress/.vuepress/theme/sidebar/leetcode.ts) 与页面标题 [Solutions](../../documents/leetcode/solutions/README.md) 拼写不同，链接路径本身为 `solutions/`。

### 3. 把 AI 审查材料变成一次能独立完成的练习

[AI 目录](../../documents/trending/ai/README.md)已有按审查任务组织的路径。[断链练习](../../documents/trending/ai/failure-output-driven-ai-coding-drill.md)展示了失败输出，[样板报告](../../documents/trending/ai/ai-coding-audit-mock-report.md)展示了交付形式，[PR 模板](../../.github/pull_request_template.md)要求记录验证范围。与同类教程相比，本站可以让学习者同时扮演修改者和复核者。

最小练习可以直接取材于上面的发现。给读者一个文件不存在的例子，再给一个文件存在但片段编号错误的例子。要求先预测检查结果，再解释漏检原因，最后提交带有行号、差异和未验证项的短报告。完成标准是另一人能按报告重现判断。

### 4. 给资源和摘要不同的维护方式

[Awesome](../../documents/awesome/README.md) 已分为七类，适合按场景比较工具。[Digest](../../documents/digest/README.md) 已有日、周、月入口，当前只有[每日热点](../../documents/digest/daily/README.md)列出一期正文。适合先给这一期补直接来源，再把仍有长期价值的条目放入专题清单。当前样本不足以判断持续更新能力或读者留存。

## 横向结论与实施顺序

| 顺序 | 对照得出的选择 | 最小改动建议 | 如何判断有效 |
| --- | --- | --- | --- |
| 1 | 用 CS-Notes 的任务入口，保留 fullstack-tutorial 式分科总览 | 给总目录及两个分区首页补站内入口，先试一条二分查找路线 | 从总目录沿正文链接能到题解，读者能说清两道题的返回条件 |
| 2 | 借鉴 LeetCode 全解的稳定单题入口，保留本站嵌入复用 | 先核对四处错配，再用临时样例验证片段边界 | 编号错误能被定位，复用处能看到预期题解 |
| 3 | 用老金的同输入练习串联本站审查材料 | 让两名读者独立判断同一组断链与错号样本 | 两份报告能复现同一问题，并准确写明检查范围 |
| 4 | 结合周刊的时间索引与 Awesome 的主题筛选 | 先维护一期有直接来源的摘要及一条长期资源记录 | 从任一入口都能追溯原文，读者清楚何时收录及为何保留 |

这些是下一轮可验证的建议，本次只做评审和调研。没有用户行为数据，优先级依据是现有材料能否复用、问题能否复现，以及验证所需的改动规模。

## 样本与复核方法

- **选择范围**　从本站已引用的仓库出发，在 GitHub 搜索“计算机基础 面试”“程序员 学习 知识”“developer roadmap”“programming interview”“AI coding guide”等关键词，补充个人技术笔记、资源策展和周刊样本。保留有公开内容，且与本站至少一个核心读者任务重合的仓库。纯建站框架、空白主题和通用笔记软件不参与排名。
- **数据来源**　2026-12-12 逐仓读取 GitHub REST API 的 `stargazers_count`，按整数降序编号。可用 `gh api repos/CyC2018/CS-Notes --jq .stargazers_count` 查询当前值，其他仓库替换所有者和仓库名即可。Stars 会变化，提交链接只固定内容版本。榜单体现样本关注度，不能直接推断教学质量或活跃用户数。
- **纵向分析**　每篇均以仓库首页和一份具体材料为证据，沿读者起点、使用步骤、可见结果展开，再与本站和一个相邻样本对照。页面里的试验和验收方式是本次建议。未逐一运行第三方课程、在线工具或示例代码。
- **本地基线**　文件计数取自 `git ls-tree -r --name-only -z bf3635a91 documents/` 中以 `.md` 结尾的路径。题解统计限定在上述两处目录，对引用的文件名和片段编号去重后，比对开始标记及其后第一个结束标记。未将未提交文章纳入统计。本文位于仓库研究目录，未接入站点发布源。
