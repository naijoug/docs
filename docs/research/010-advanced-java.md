# 010 · advanced-java

[返回排名与横向对比](README.md) · 架构问答 · [doocs/advanced-java](https://github.com/doocs/advanced-java) · **79,199 Stars**（2026-12-12）

面向具备后端经验、需要回答连续追问的开发者。它把同一个技术组件拆成多种会改变答案的运行条件。

## 读者如何使用

1. 以消息队列为例，目录先问使用原因和代价，再分到可用性、重复消费、丢失、顺序与积压等问题。
2. 重复消费一文先交代面试官想确认什么，再以消费进度和重复处理的例子展开。读者需要区分重复投递与重复产生业务结果。
3. 文章列出业务标识、数据库唯一键等思路，方便继续讨论适用条件。具体方案仍需结合并发、失败重试和事务边界验证。

依据为[仓库首页](https://github.com/doocs/advanced-java/blob/9ea42df9fa11f9db5617e9e0b863316f36939818/README.md)和[重复消费与幂等性](https://github.com/doocs/advanced-java/blob/9ea42df9fa11f9db5617e9e0b863316f36939818/docs/high-concurrency/how-to-ensure-that-messages-are-not-repeatedly-consumed.md)。链接固定在默认分支 2026-12-06 的提交。

## 与本站及同类项目的异同

本站[数据库问答](../../documents/interview/core/0x06.database.md)已有缓存雪崩、击穿和穿透问题。[Redis 笔记](../../documents/backend/database/redis.md)可以查命令。将两者串起来时，追问最能揭示读者是记住了术语，还是知道判别依据。

**对照 [System Design Primer](002-system-design-primer.md)**　System Design Primer 从整体服务向下拆解，这里从一个出错现象向上追溯设计假设。两种训练正好覆盖方案设计和故障推理。

## 可以在本站试什么

为现有缓存题追加两个条件，分别是同一热门键突然失效、大量不同键同一时刻失效。要求先指出还需要看哪项观测数据，再提出处置思路。

**验收方式**　读者能说明两种情况的区别，并给出一个会让自己改变原判断的观测结果。
