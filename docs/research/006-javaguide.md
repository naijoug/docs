# 006 · JavaGuide

[返回排名与横向对比](README.md) · 后端知识库 · [Snailclimb/JavaGuide](https://github.com/Snailclimb/JavaGuide) · **159,859 Stars**（2026-12-12） · [查找本项目原文](official-docs.html#006)

适合有后端目标、复习周期明确的人。这里值得研究的是如何给同一批材料排出不同的优先级。

## 读者如何使用

1. 可在完整指南和突击入口之间选择，也可直接进入后端面试计划。项目经历与简历被安排在准备初期，影响后续专题的取舍。
2. 计划将四周压缩版和八周标准版并列。Java、MySQL 和 Redis 在短版中集中到一周，在标准版中分开安排。
3. 后段包含模拟面试和查漏补缺。读者可以据自己的项目筛选分布式、JVM 和排查题，计划还给出阶段产出和自测方式。

依据为[仓库首页](https://github.com/Snailclimb/JavaGuide/blob/2396368b87f709950cac95fe9eea75afa9230515/README.md)和[后端面试通关计划](https://github.com/Snailclimb/JavaGuide/blob/2396368b87f709950cac95fe9eea75afa9230515/docs/interview-preparation/backend-interview-plan.md)。链接固定在默认分支 2026-12-11 的提交。

## 同一项能力如何安排两档训练

[在线计划](https://javaguide.cn/interview-preparation/backend-interview-plan.html)先让候选人界定目标和项目，再安排知识复习、模拟与面试后复盘。可以用 Redis 检查两种计划的差别。

| 场景 | 可进入的材料 | 读者留下的证据示例 |
| --- | --- | --- |
| 四周内赶进度 | 从简历中挑一次缓存使用，查[缓存基础](https://github.com/Snailclimb/JavaGuide/blob/2396368b87f709950cac95fe9eea75afa9230515/docs/database/redis/cache-basics.md) | 能说出为何加缓存、失效后哪个请求会回源 |
| 八周内补原理 | 用[三种读写策略](https://github.com/Snailclimb/JavaGuide/blob/2396368b87f709950cac95fe9eea75afa9230515/docs/database/redis/3-commonly-used-cache-read-and-write-strategies.md)对照项目 | 画出读写顺序，标出哪一步失败会读到旧值 |
| 被问到项目故障 | 回到[阻塞问题专题](https://github.com/Snailclimb/JavaGuide/blob/2396368b87f709950cac95fe9eea75afa9230515/docs/database/redis/redis-common-blocking-problems-summary.md) | 记下当时缺少的观测信息，下一次用项目数据补答 |

表中产出是把计划用于同一案例的示范。周期由读者按文章选择，没有据此推断站点会依据简历自动排课。

## 同一内容如何被导航、搜索和发布

1. [VuePress 配置](https://github.com/Snailclimb/JavaGuide/blob/2396368b87f709950cac95fe9eea75afa9230515/docs/.vuepress/config.ts)采用 Vite 和 [Hope 主题](https://github.com/Snailclimb/JavaGuide/blob/2396368b87f709950cac95fe9eea75afa9230515/docs/.vuepress/theme.ts)。[侧栏](https://github.com/Snailclimb/JavaGuide/blob/2396368b87f709950cac95fe9eea75afa9230515/docs/.vuepress/sidebar/index.ts)按路径组织学科、路线、AI 等材料。计划页只需引用文章，日程调整与正文更新可以独立完成。
2. [阅读开关](https://github.com/Snailclimb/JavaGuide/blob/2396368b87f709950cac95fe9eea75afa9230515/docs/.vuepress/components/LayoutToggle.vue)切换页面布局，并把偏好放在 localStorage。这个状态能延续阅读习惯，不能表示某一阶段已学完。
3. [索引脚本](https://github.com/Snailclimb/JavaGuide/blob/2396368b87f709950cac95fe9eea75afa9230515/scripts/docsearch-index.mjs)从站点地图取 URL，读取 HTML，按标题层级、正文和锚点构造搜索记录。主题只在 DocSearch 参数齐全时启用该入口。[构建工作流](https://github.com/Snailclimb/JavaGuide/blob/2396368b87f709950cac95fe9eea75afa9230515/.github/workflows/test.yml)保存主站产物，[发布工作流](https://github.com/Snailclimb/JavaGuide/blob/2396368b87f709950cac95fe9eea75afa9230515/.github/workflows/main-site.yml)另行支持发布、回滚和同步搜索索引。

因此验收一次文章改名需要分别检查计划里的链接、学科侧栏和搜索落点。只确认首页能打开，无法发现旧索引仍指向已改名的小节。

## 与本站及同类项目的异同

本站[数据库面试题](../../documents/interview/core/0x06.database.md)覆盖事务、索引和 Redis 缓存问题，[Redis 页面](../../documents/backend/database/redis.md)可查命令。技术范围有交集，本站还面向移动端和多语言读者，照搬 Java 岗位日程会引入无关内容。

**对照 [advanced-java](010-advanced-java.md)**　JavaGuide 用日程决定这一轮看什么，advanced-java 把某个问题拆成一串追问。前者能筛选主题，后者适合模拟面试时深挖。

## 可以在本站试什么

给数据库复习设计两档。短版只做索引和缓存自测，长版增加一次用项目数据解释索引选择的练习，两档共用原问题链接。

**验收方式**　只做短版的人能指出一个薄弱点，进入长版的人能用一个查询实例解释取舍，作者只需维护一份答案。
