---
title: 文档目录
icon: lightbulb

index: false

---

<!-- more -->

## 三天练习路线

第一次来，可以按顺序练三天。每次先独立写下预测，再看演示或参考答案。时间有限时，直接选一行即可。

| 时间 | 今天做什么 | 留下什么 |
| --- | --- | --- |
| 第一天 · 10 分钟 | 打开[二分查找演示](programmer/core/algorithm/0x02.search.md)，分别查 4、5 和 9 | 画出最后一次比较的区间，解释未命中时插入点为何可能等于数组长度 |
| 第二天 · 15 分钟 | 用同一输入做[两道去重题](leetcode/solutions/two-pointer.md)，把保留上限从一次改成两次 | 两个有效前缀，以及第一处写入决定发生变化的位置 |
| 第三天 · 30 分钟 | 设计一个[到期失效的代码分享服务](backend/service/share-snippet.md)，再应对一次热点访问 | 一张读写流程图、一行容量估算和一个推翻原方案的条件 |

**复盘**　合上答案，换一组输入或一个业务条件，重新解释哪一步必须改变。如果只能重复原答案，回到那一步补一个反例。

路线编排参考 [CS-Notes 的学习路线](https://github.com/CyC2018/CS-Notes/blob/fee5d2f7394c75bd5fb61b110c05a12a1b64c30c/README.md) 和 [Tech Interview Handbook 的限时练习计划](https://github.com/yangshun/tech-interview-handbook/blob/e1d28e8886c0b6ff3e50da991ce0e895134ddc59/apps/website/contents/coding-interview-study-plan.md)。

## 按目标选练习

| 目标 | 从这里开始 | 练完后试着回答 |
| --- | --- | --- |
| 复习算法 | [二分查找](programmer/core/algorithm/0x02.search.md) → [LeetCode 题库](leetcode/README.md) | 没找到目标时，为什么第 704 题返回 -1，第 35 题却返回插入位置？ |
| 准备面试 | [选择面试方向](interview/README.md) → [网络问答](interview/core/0x05.network.md) | 打开一个网页时，域名解析和建立连接各解决了什么问题？ |
| 复核 AI 的改动 | [复现两类错误](trending/ai/failure-output-driven-ai-coding-drill.md) → [审查报告样例](trending/ai/ai-coding-audit-mock-report.md) | 检查通过后，还需要人确认什么？ |

## 用一个问题串起多个专题

每次选一行。先写下自己的判断，再沿着链接做实验，最后用右栏的问题检查能否把几个知识点连起来。

| 问题 | 阅读顺序 | 换个条件再试 |
| --- | --- | --- |
| 为什么聊天记录翻页时重复了？ | [HTTP](programmer/network/0x01.http.md) → [Nginx](backend/server/web/nginx.md) → [PostgreSQL](backend/database/postgres.md) | 翻页前插入一条新消息，下一页的起点怎么选？ |
| 热门链接到期后为什么还能读到？ | [缓存](programming/topic/cache.md) → [Redis](backend/database/redis.md) → [布隆过滤器](programmer/core/data-structure/0x13.bloom-filter.md) | 缓存中有旧值，过滤器也说可能存在，谁决定最终结果？ |
| 断网后消息应该重发吗？ | [WebSocket](programmer/network/0x03.websocket.md) → [错误处理](programming/topic/error.md) → [即时通讯](programmer/biz/im.md) | 消息已经入库，确认却丢失，如何避免重复气泡？ |
| 后台任务为什么会卡住界面？ | [进程与线程](programmer/system/process-thread.md) → [多线程](programming/topic/thread.md) → [GCD](frontend/client/ios/advanced/dispatch.md) → [内存管理](programming/topic/memory.md) | 页面已关闭，哪个回调还在持有页面？ |
| 列表刷新后，状态跟着谁走？ | [Swift Codable](programming/lang/swift/basic/codable.md) → [Flutter 渲染](frontend/client/flutter/basic/0x06.rendering.md) → [JavaScript 模块化](programming/lang/javascript/basic/0x03.module.md) | 分别找出消息标识、列表项的 Key 和模块实例的作用范围。 |
| 怎样选算法？ | [图](programmer/core/data-structure/0x09.graph.md) → [并查集](programmer/core/data-structure/0x12.union-find-disjoint-set.md) → [堆](programmer/core/data-structure/0x10.heap.md) → [动态规划](programmer/core/algorithm/0x08.dynamic-programming.md) | 求连通性、最短路径、前 k 大和最少硬币数，各需要记住哪些信息？ |

## 按主题查阅

- [程序员必备技能](programmer/README.md)
- [编程知识](programming/README.md)
- [前端](frontend/README.md)
- [后端](backend/README.md)
- [面试题](interview/README.md)
- [LeetCode](leetcode/README.md)
- [热门技术](trending/README.md)
- [Awesome](awesome/README.md)
- [Digest](digest/README.md)
