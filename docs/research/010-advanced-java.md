# 010 · advanced-java

[返回排名与横向对比](README.md) · 架构问答 · [doocs/advanced-java](https://github.com/doocs/advanced-java) · **79,199 Stars**（2026-12-12） · [查找本项目原文](official-docs.html#010)

面向具备后端经验、需要回答连续追问的开发者。它把同一个技术组件拆成多种会改变答案的运行条件。

## 读者如何使用

1. 以消息队列为例，目录先问使用原因和代价，再分到可用性、重复消费、丢失、顺序与积压等问题。
2. 重复消费一文先交代面试官想确认什么，再以消费进度和重复处理的例子展开。读者需要区分重复投递与重复产生业务结果。
3. 文章列出业务标识、数据库唯一键等思路，方便继续讨论适用条件。具体方案仍需结合并发、失败重试和事务边界验证。

依据为[仓库首页](https://github.com/doocs/advanced-java/blob/9ea42df9fa11f9db5617e9e0b863316f36939818/README.md)和[重复消费与幂等性](https://github.com/doocs/advanced-java/blob/9ea42df9fa11f9db5617e9e0b863316f36939818/docs/high-concurrency/how-to-ensure-that-messages-are-not-repeatedly-consumed.md)。链接固定在默认分支 2026-12-06 的提交。

## 用一笔订单串起四轮面试

[消息队列面试场景](https://github.com/doocs/advanced-java/blob/9ea42df9fa11f9db5617e9e0b863316f36939818/docs/high-concurrency/mq-interview.md)从下单后通知库存服务切入。面试官可以保留同一份业务背景，只改变一个现象。下表中的取证问题是演练建议。

| 面试官改变的条件 | 该转去哪一页 | 回答前先补哪条信息 |
| --- | --- | --- |
| 直接调用也能完成 | 场景对话中的选型追问 | 下单是否必须等待库存结果，能承受多长延迟？ |
| 库存被扣两次 | 重复消费与幂等性 | 两次处理是不是同一个业务动作，是否都有写入记录？ |
| 订单存在，库存没有变化 | [可靠传输](https://github.com/doocs/advanced-java/blob/9ea42df9fa11f9db5617e9e0b863316f36939818/docs/high-concurrency/how-to-ensure-the-reliable-transmission-of-messages.md) | 生产、队列、消费三个环节中，最后一次可确认的成功在哪里？ |
| 取消先于下单生效 | [顺序问题](https://github.com/doocs/advanced-java/blob/9ea42df9fa11f9db5617e9e0b863316f36939818/docs/high-concurrency/how-to-ensure-the-order-of-messages.md) | 哪些事件必须有序，约束限于同一订单还是所有订单？ |

这种组织还延伸到分布式、可用性、微服务和海量数据。顺着[分布式连问](https://github.com/doocs/advanced-java/blob/9ea42df9fa11f9db5617e9e0b863316f36939818/docs/distributed-system/distributed-system-interview.md)练习时，先给出当前假设，听完下一问后指出原答案哪一部分失效，比在一页堆齐所有标准答案更容易诊断薄弱点。

## 题目之间的关系如何实现

[在线站点](https://java.doocs.org/)对应的[VitePress 配置](https://github.com/doocs/advanced-java/blob/9ea42df9fa11f9db5617e9e0b863316f36939818/docs/.vitepress/config.mts)显式组织导航和侧栏，使用本地搜索和编辑入口。[布局组件](https://github.com/doocs/advanced-java/blob/9ea42df9fa11f9db5617e9e0b863316f36939818/docs/.vitepress/theme/Layout.vue)在统一页脚槽插入社区入口。单题 Markdown 负责情景、面试动机和分析，换一条追问主要依赖目录或正文链接。公开实现没有显示根据答题结果自动出下一问的引擎。

[部署流程](https://github.com/doocs/advanced-java/blob/9ea42df9fa11f9db5617e9e0b863316f36939818/.github/workflows/deploy.yml)从 main 构建静态目录，写入站点域名并交给 GitHub Pages。配置里启用了 `ignoreDeadLinks`，所以构建成功不能证明整条追问路径可走通。要把这组内容用于训练，至少要单测每个分支能否到达目标题和原场景。

## 与本站及同类项目的异同

本站[数据库问答](../../documents/interview/core/0x06.database.md)已有缓存雪崩、击穿和穿透问题。[Redis 笔记](../../documents/backend/database/redis.md)可以查命令。将两者串起来时，追问最能揭示读者是记住了术语，还是知道判别依据。

**对照 [System Design Primer](002-system-design-primer.md)**　System Design Primer 从整体服务向下拆解，这里从一个出错现象向上追溯设计假设。两种训练正好覆盖方案设计和故障推理。

## 可以在本站试什么

为现有缓存题追加两个条件，分别是同一热门键突然失效、大量不同键同一时刻失效。要求先指出还需要看哪项观测数据，再提出处置思路。

**验收方式**　读者能说明两种情况的区别，并给出一个会让自己改变原判断的观测结果。
