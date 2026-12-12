# 002 · System Design Primer

[返回排名与横向对比](README.md) · 系统设计 · [donnemartin/system-design-primer](https://github.com/donnemartin/system-design-primer) · **380,108 Stars**（2026-12-12）

适合已经认识缓存、存储和网络组件，却难以在面试中解释选型的人。它把零散知识放回一个有边界的问题里。

## 读者如何使用

1. 先看学习指南和设计题。以文本分享服务为例，先列哪些用例要做、哪些暂时排除，再给出流量和存储假设。
2. 从用量估算推到总体架构，再细化核心组件。案例把共性概念链接回主题说明，读者可以在方案和原理之间往返。
3. 先画自己的方案，再与示例图、讨论和代码对照。Anki 卡组适合复习概念，设计题则检验能否在约束变化时重做决策。

依据为[仓库首页](https://github.com/donnemartin/system-design-primer/blob/ae9bbd7b02d90b9866215de185217d33f39ab733/README.md)和[Pastebin 设计题](https://github.com/donnemartin/system-design-primer/blob/ae9bbd7b02d90b9866215de185217d33f39ab733/solutions/system_design/pastebin/README.md)。链接固定在默认分支 2026-03-20 的提交。

## 与本站及同类项目的异同

本站[后端入口](../../documents/backend/README.md) 已引用这个项目，也有 [Redis 命令](../../documents/backend/database/redis.md)和[架构面试题](../../documents/interview/core/0x12.architecture.md)。读者从这三页入手时，还要自己找出哪些知识能回答同一道设计题。

**对照 [advanced-java](010-advanced-java.md)**　两者都从面试问题出发。System Design Primer 要求先给完整系统划边界，advanced-java 擅长追问某个组件在异常条件下的行为。

## 可以在本站试什么

试写一道“保存并分享代码片段”的题目。只给保留期限、读写比例和访问量，要求先设计不带缓存的版本，再判断何时值得增加缓存。

**验收方式**　读者能提交一张架构草图和一条容量估算，并指出一个会使原方案失效的条件。
