---
title: 文档目录
icon: lightbulb

index: false

---

<!-- more -->

[打开学习中心](learn.md) · 选择知识路线、复习错题、运行算法实验或直接向站内文档提问。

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
| 复核 AI 的改动 | [复现两类错误](trending/ai/06-agentic-coding/failure-output-driven-ai-coding-drill.md) → [PR 最小审查入口](trending/ai/06-agentic-coding/ai-generated-pr-review-entry.md) | 检查通过后，还需要人确认什么？ |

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

## 跨语言与客户端练习

从消息列表出发，每行选择两种熟悉的实现做对照。先写预期，再运行示例，最后改变一个输入检查边界。

| 问题 | 阅读顺序 | 动手验证 |
| --- | --- | --- |
| 同一份数据如何跨语言传递？ | [五种语言对照](programming/topic/language-comparison.md) → [Swift 可选值](programming/lang/swift/basic/0x01.guide.md) → [Dart JSON](programming/lang/dart/advanced/0x05.serializable.md) → [JavaScript 空值](programming/lang/javascript/basic/javascript-x.md) → [TypeScript 收窄](programming/lang/typescript/basic/0x01.guide.md) → [Python 异常](programming/lang/python/basic/0x05.error.md) | 从 7 开始，依次输入 0、缺字段、null 和非法值，列出每步的状态。 |
| 怎样隔离两份草稿？ | [Swift 值与引用](programming/lang/swift/basic/0x02.object-oriented.md) → [API 设计](programming/lang/swift/advanced/code-style.md) → [JavaScript 原型](programming/lang/javascript/basic/0x02.object-oriented.md) → [TypeScript 接口](programming/lang/typescript/basic/0x02.object-oriented.md) → [泛型](programming/lang/typescript/advanced/generics.md) → [Python 实例](programming/lang/python/basic/0x02.object-oriented.md) | 修改一份草稿，验证另一个用户的内容不变。 |
| 请求乱序时保留哪份结果？ | [Swift 并发](programming/lang/swift/advanced/concurrency.md) → [Dart 超时](programming/lang/dart/advanced/0x06.network.md) → [事件循环](programming/lang/javascript/advanced/event-loop.md) → [Python 任务组](programming/lang/python/advanced/asyncio.md) | 让旧请求最后完成，再观察取消、失败和成功分别如何处理。 |
| 列表打开慢，切换后还会丢状态？ | [iOS 启动](frontend/client/ios/advanced/launch.md) → [SwiftUI 状态](frontend/client/ios/basic/0x05.swiftui.md) → [Flutter 路由](frontend/client/flutter/basic/0x04.route.md) → [页面返回](frontend/client/flutter/widget/0x10.navigation.md) → [异步快照](frontend/client/flutter/widget/0x11.builder.md) | 记录首行可点击的时刻，再验证重排、重建和返回空值。 |
| 提示条消失后为什么点不动？ | [手势](frontend/client/flutter/widget/0x07.gesture.md) → [动画](frontend/client/flutter/widget/0x08.animation.md) → [绘制](frontend/client/flutter/widget/0x09.painting.md) | 在动画起点、中点和终点分别检查命中区域与绘制范围。 |
| 浏览器里如何更新一行数据？ | [浏览器](frontend/web/topic/browser.md) → [Dart Web](programming/lang/dart/advanced/0x07.web.md) → [Vue](frontend/web/vue/basic.md) → [Vue Router](frontend/web/vue/router.md) → [React](frontend/web/topic/react.md) | 分别验证点击、筛选、快速切换会话和连续更新。 |
| 换个目录还能运行吗？ | [开发环境](programming/topic/env.md) → [Python 模块](programming/lang/python/basic/0x03.module.md) → [文件读写](programming/lang/python/basic/0x04.io.md) → [Vite 部署](frontend/web/topic/vite.md) | 区分进程工作目录、模块导入起点和浏览器资源路径。 |

## 每日训练

进入[刷题训练](leetcode/training.md)，按难度和方法选题。先写下预期结果，尝试后标记需要复习的题目。进度只保存在当前浏览器。

## 算法对照练习

[十组专题与 30 道题](leetcode/solutions/README.md)按解题时需要作出的判断分组。第一遍先预测，第二遍换一个条件再做。

| 可用时间 | 练习 | 核对方法 |
| --- | --- | --- |
| 10 分钟 | [括号与边界](leetcode/solutions/bracket-boundaries.md) | 对同一个串分别回答全串是否合法、最长有效片段有多长 |
| 20 分钟 | [连续区间与窗口](leetcode/solutions/window-and-prefix.md) | 逐窗扫描一次，再与单调队列的每一步比较 |
| 30 分钟 | [从遍历重建树](leetcode/solutions/tree-intervals.md) → [垂直遍历](leetcode/solutions/vertical-order.md) | 重建后生成输入序列，再把两个同位置的值对调，检查输出顺序 |

## 设计一个带 AI 助手的团队资料库

选一个故障，先写下用户看到的现象，再沿着服务流程找出需要记录的证据。各篇中的示例数据、时限和成本均为教学假设。

| 场景 | 推荐顺序 | 验收方法 |
| --- | --- | --- |
| 撤销链接后仍能读到资料 | [账号与成员](programmer/biz/account-identity.md) → [短链接](backend/service/short-link.md) → [索引更新](trending/ai/04-rag-eval/rag-chunking.md) | 列出原文、旧地址、AI 引用三条读取路径 |
| 会议录音断网后重复上传 | [实时通话](programmer/biz/voip.md) → [码率与缓冲](programmer/biz/media.md) → [分片上传](backend/service/resumable-upload.md) | 估算十分钟文件大小，写出缺片清单 |
| 续期后又收到过期提醒 | [订阅权益](backend/service/subscription-entitlements.md) → [通知投递](backend/service/notification-delivery.md) → [本地化](programmer/biz/localization.md) | 在时间线上标明生效时间、收到时间和用户当地时间 |
| 长文问答首字慢、重连后重复 | [分词与预算](trending/ai/01-foundation/token-context-budget.md) → [注意力](trending/ai/01-foundation/attention-transformer.md) → [KV 缓存](trending/ai/02-inference/prefill-kv-cache.md) → [流式响应](backend/service/chat-stream.md) | 计算缓存占用，再验证重复事件不会多写一段 |
| 回答援引了错误资料 | [向量表示](trending/ai/01-foundation/embedding-similarity.md) → [混合检索](trending/ai/04-rag-eval/hybrid-retrieval.md) → [采样](trending/ai/01-foundation/training-and-sampling.md) → [问答评测](trending/ai/04-rag-eval/answer-evaluation.md) | 固定问题，分别替换证据和回答 |
| 工单创建后进程退出 | [工具调用](trending/ai/05-agent/structured-tool-calls.md) → [任务恢复](trending/ai/05-agent/agent-state-recovery.md) | 指出哪个操作必须先核对结果再重试 |
| 换模型后费用下降，问题解决了吗？ | [产品指标](programmer/biz/product-metrics.md) → [模型路由](trending/ai/02-inference/model-routing-cost.md) | 用相同分母计算通过率和有效回答成本 |

**动手入口**　[用 Python 在本地排查四道问答题](trending/ai/04-rag-eval/offline-rag-lab.md)。无需联网和模型账号，先预测第 3 到第 6 行输出，再运行对照。

## 从操作系统到线上排障

以团队资料库为例，每次选择一个现象，先记录能推翻自己判断的观察结果，再打开入口做对照。

| 方向 | 任务 | 入口 |
| --- | --- | --- |
| 操作系统 | 从等待时间判断任务在排队、阻塞还是计算 | [CPU 调度与排队时间](programmer/system/cpu-scheduling.md) · [全部章节](programmer/system/README.md) |
| 网络 | 定位一次切换地址后的慢请求 | [DNS 解析与切换延迟](programmer/network/dns-resolution.md) · [全部章节](programmer/network/README.md) |
| 数据库 | 复现名额争抢并检查查询计划 | [B+ 树索引与页面访问](backend/database/btree-pages.md) · [全部章节](backend/database/README.md) |
| 分布式系统 | 推演重复投递和部分成功 | [复制延迟与写后读](backend/service/replica-consistency.md) · [全部章节](backend/service/README.md) |
| 软件工程 | 依次验证行为、环境和模块边界 | [单元测试与集成测试的边界](programming/topic/test-boundaries.md) · [全部章节](programming/topic/README.md) |
| 可观测性 | 用同一批请求比较错误率和尾部延迟 | [日志、指标与服务目标](backend/service/service-signals.md) · [全部章节](backend/service/README.md) |

## 客户端与语言实验

先运行[分片上传实验 · 三种客户端恢复同一次传输](programming/topic/upload-clients.md)，按分片确认、丢失确认、取消三条路径比较行为。再选一个方向继续。

- [iOS 内存排查与页面生命周期](frontend/client/ios/advanced/memory-lab.md) · [Flutter 卡顿定位与布局实验](frontend/client/flutter/basic/performance.md)
- [TypeScript 接口边界与类型映射](programming/lang/typescript/advanced/api-client.md) · [Python 装饰器、生成器与资源管理](programming/lang/python/advanced/pipeline.md)
- [Go 接口、协程与取消](programming/lang/go.md) · [Go Web 请求与处理器测试](backend/service/go.md) · [Rust 所有权、借用与并发](programming/lang/rust.md)

## 按主题查阅

- [程序员必备技能](programmer/README.md)
- [编程知识](programming/README.md)
- [前端](frontend/README.md)
- [后端](backend/README.md)
- [面试题](interview/README.md)
- [LeetCode](leetcode/README.md)
- [热门技术](trending/README.md)
- [Awesome](awesome/README.md)
