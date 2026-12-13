# 002 · System Design Primer

[返回排名与横向对比](README.md) · 系统设计 · [donnemartin/system-design-primer](https://github.com/donnemartin/system-design-primer) · **380,108 Stars**（2026-12-12） · [查找本项目原文](official-docs.html#002)

适合已经认识缓存、存储和网络组件，却难以在面试中解释选型的人。它把零散知识放回一个有边界的问题里。

## 读者如何使用

1. 先看学习指南和设计题。以文本分享服务为例，先列哪些用例要做、哪些暂时排除，再给出流量和存储假设。
2. 从用量估算推到总体架构，再细化核心组件。案例把共性概念链接回主题说明，读者可以在方案和原理之间往返。
3. 先画自己的方案，再与示例图、讨论和代码对照。Anki 卡组适合复习概念，设计题则检验能否在约束变化时重做决策。

依据为[仓库首页](https://github.com/donnemartin/system-design-primer/blob/ae9bbd7b02d90b9866215de185217d33f39ab733/README.md)和[Pastebin 设计题](https://github.com/donnemartin/system-design-primer/blob/ae9bbd7b02d90b9866215de185217d33f39ab733/solutions/system_design/pastebin/README.md)。链接固定在默认分支 2026-03-20 的提交。

## 把一道开放题拆成可复查的决策

| 练习阶段 | 分享文本服务的例子 | 面试时用什么追问 |
| --- | --- | --- |
| 划定范围 | 创建短链接、读取正文、统计访问、处理过期 | 如果只存跳转地址，哪一笔存储估算要重算？ |
| 画读写路径 | 写入时分配短码并检查冲突，关系表保存短码到文件位置的映射，正文另存 | 元数据已写入而文件不可读时，用户拿到什么？ |
| 单独处理统计 | 访问日志可按月份和地址归并 | 报表晚一天和读取链接晚一天，有何不同？ |
| 增加压力 | 热门链接使访问集中，过期使缓存值可能失效 | 哪些路径允许旧值，哪个判断必须发生在返回正文前？ |

中列取自设计案例，右列是延伸问题。读者还可从[中文总纲](https://github.com/donnemartin/system-design-primer/blob/ae9bbd7b02d90b9866215de185217d33f39ab733/README-zh-Hans.md)进入原理复习，或在[面向对象练习](https://github.com/donnemartin/system-design-primer/tree/ae9bbd7b02d90b9866215de185217d33f39ab733/solutions/object_oriented_design)中用 Notebook 练习把职责分给类。三套 [Anki 卡组](https://github.com/donnemartin/system-design-primer/tree/ae9bbd7b02d90b9866215de185217d33f39ab733/resources/flash_cards)分别覆盖概念、系统题和对象设计，复习进度由读者的卡片工具管理。

## 教材如何交付，示例实现到了哪一步

- **出版路径**　[生成脚本](https://github.com/donnemartin/system-design-primer/blob/ae9bbd7b02d90b9866215de185217d33f39ab733/generate-epub.sh)用 Pandoc 生成阅读包。英文版把首页和系统题目录下的解答串起来，跳过模板等条目。中文简繁版和日文版各以对应 README 为输入。要核对某一题，直接看[题目目录](https://github.com/donnemartin/system-design-primer/tree/ae9bbd7b02d90b9866215de185217d33f39ab733/solutions/system_design/pastebin)比假设各语种离线包内容等价更可靠。
- **示例路径**　[HitCounts](https://github.com/donnemartin/system-design-primer/blob/ae9bbd7b02d90b9866215de185217d33f39ab733/solutions/system_design/pastebin/pastebin.py)的 mapper 为每次访问发出一条计数，reducer 求和。提取 URL 和年月的函数保留了 `pass`。它展示统计任务的接口，读者还需补解析、准备日志和验证聚合。案例图中的存储、缓存和清理服务没有因此变成可运行的产品。

最有用的产品设计是先收一版估算，再揭示参考架构。保存原假设才能看出第二版多出的缓存究竟解决了什么。

## 与本站及同类项目的异同

本站[后端入口](../../documents/backend/README.md) 已引用这个项目，也有 [Redis 命令](../../documents/backend/database/redis.md)和[架构面试题](../../documents/interview/core/0x12.architecture.md)。[分享服务练习](../../documents/backend/service/share-snippet.md)已把容量、过期与热点集中到同一道题。

**对照 [advanced-java](010-advanced-java.md)**　两者都从面试问题出发。System Design Primer 要求先给完整系统划边界，advanced-java 擅长追问某个组件在异常条件下的行为。

## 可以在本站试什么

沿用七天失效的练习，加一道可选的访问统计题。给两个月各一条同地址的记录，要求画出同步读取与异步统计的分界，解释为什么统计晚到不能影响过期判断。

**验收方式**　读者能提交一张架构草图和一条容量估算，并指出一个会使原方案失效的条件。
