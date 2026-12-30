---
title: Agent 面试题来源与核查说明
icon: book
index: true
order: 4
---

# Agent 面试题来源与核查说明

这份说明记录[Agent 工程面试 40 题](agent-interview-questions.md)的选题来源、阅读范围和技术纠正。掘金文章用于发现值得追问的问题，答案结合一手资料与独立的工程分析重新组织，不照搬对话、项目履历或性能数字。

<!-- more -->

## 阅读范围

整理日期：2026-11-05（美国太平洋时间）。作者是[沉默王二](https://juejin.cn/user/958429870690413)。浏览了主页前两页动态中的标题和摘要，并读取下列七篇文章的相关正文；这是围绕 Agent 工程面试的定向筛选，不是作者全部历史文章的穷尽归档。

用户提供的三篇文章全部纳入。部分页面在文本抓取时只返回等待页，随后通过浏览器读取正文。作者站内搜索的“发布”分类未返回相关结果，不能据此推断作者没有相关文章，因此改用主页动态及文章页面核对。

下表的文章名称为方便定位的缩写，不是逐字标题。A—G 是本文的来源编号，不代表题目来自真实招聘题库；未独立核实文章中的面试经历。

| 编号 | 原文入口 | 本次提取的选题方向 | 题库关联 |
| --- | --- | --- | --- |
| A | [腾讯一面：SubAgent、Plan、Skill](https://juejin.cn/post/7665184555516395555) | 调度、后台任务、技能与记忆 | Q12—Q14、Q19—Q20、Q23—Q28 |
| B | [携程话题附 Coding Agent 面试题](https://juejin.cn/post/7667495083470471177) | Prompt 组织、压缩、增量规划 | Q15—Q18、Q24、Q26、Q38 |
| C | [CLAUDE.md 维护](https://juejin.cn/post/7645501139741327401) | 指令维护、加载范围、约束机制 | Q21—Q22 |
| D | [腾讯面试：LLM、ReAct、MCP、Memory、Skills](https://juejin.cn/post/7667008177453252659) | 执行循环、模块边界、流式工具调用 | Q1—Q4、Q8—Q9、Q11、Q19、Q36 |
| E | [阿里一面：LangChain、Multi-Agent、A2A](https://juejin.cn/post/7657453685375369267) | 框架选择、图编排、协议边界 | Q5—Q6、Q10、Q25 |
| F | [实习面试：RAG、Agent、MCP、Skill](https://juejin.cn/post/7653108100300242987) | 检索链路、分片、向量、质量验证 | Q13、Q29—Q34、Q40 |
| G | [AI 编程输出质量与六个实践案例](https://juejin.cn/post/7650809417412509732) | 验证入口、Hook、上下文管理 | Q7、Q22、Q35—Q37、Q39 |

题号映射表示选题关联，不表示原文给出了题库中的全部答案。幂等、权限校验、评测设计和综合场景中的具体方案，是整理者补充的工程推演。未运行 PaiCLI、PaiAgent 或派聪明项目，也未逐行核对其源码；不把原文中的实现描述当作当前版本的源码事实。

模型体验、促销信息、薪酬叙事和没有实验条件的排名不作为答案依据。E 中的 Transformer 基础内容暂未展开，以保持这批题的 Agent 工程主题。

## 需要纠正或限定的说法

### 1. 上下文参数是项目选择，不是标准答案

A、B、D 描述了不同的工具数量、历史保留数量和压缩方式，有的说“轮”，有的说“消息”。没有源码版本和提交号，不能确定是版本演进还是文字差异。题库不统一这些数字，而要求说明单位、输入预算、保留内容与实测效果。压缩不能扩展模型实际的单次上下文窗口。

### 2. Prompt 越长，不等于缓存命中率越低

B 的 Skills 部分把上下文长度与缓存命中直接联系起来。更准确的回答应区分上下文成本和缓存复用：稳定前缀是否相同、缓存配置及有效期等影响命中；长而稳定的前缀也可以命中。题库 Q16 按[官方 Prompt caching 文档](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)重写。

### 3. 提示词分工不构成权限隔离

B 描述规划器和审查器共享工具注册表、靠提示词不调用工具。这可以表达角色意图，却不能保证禁止执行。题库 Q26 增加运行时工具限制和资源隔离，并提醒：禁用编辑工具但仍允许任意 Shell，也不能保证只读。依据：[子 Agent 能力配置](https://code.claude.com/docs/en/sub-agents)、[权限文档](https://code.claude.com/docs/en/permissions)。

### 4. 加载顺序不等于可靠的规则覆盖

C 将后加载、较近目录的指令概括成更高优先级。当前[官方记忆文档](https://code.claude.com/docs/en/memory)说明这些文件提供上下文，并明确提醒用户规则与项目规则发生冲突时，模型可能遵循任意一方。题库 Q21 要求消除矛盾，不把文本顺序解释成确定性的配置合并算法。

### 5. MCP 工具发现与 A2A Agent Card 要分开

E 在 MCP 服务发现的设想里引入 Agent Card。它可以是自定义系统额外采用的元数据，但不是 MCP 工具发现的必需机制。题库 Q9—Q10 分别以[MCP 架构文档](https://modelcontextprotocol.io/docs/learn/architecture)和[A2A 核心概念](https://a2a-protocol.org/latest/topics/key-concepts/)为准；MCP 也不只提供工具。

### 6. 不把 LangChain 概括成只能执行线性链

E 使用较早的模块分类和线性 Chain 对比。当前[LangChain 概览](https://docs.langchain.com/oss/python/langchain/overview)以 `create_agent`、模型、工具和 middleware 等组合能力介绍框架，并把 LangGraph 定位为较底层的编排框架。题库 Q6 讲需求和边界，不把旧模块名当作当前固定架构。

### 7. 原文 Hook 示例不能直接当作当前 Claude Code 配置

G 的 Hook 配置示例使用 `afterWrite`、`pattern`。本次查到的[官方 Hook schema](https://code.claude.com/docs/en/hooks)使用 `PostToolUse`、`matcher` 以及嵌套的 `hooks` 数组等结构。题库 Q22 只解释机制和验证方法，没有复制该示例，也没有声称已在某个客户端版本运行过配置。

### 8. 向量增维的空间成本要写明数据类型

F 对 1024 维与 2048 维的空间差给出约 8KB 的说法。若只计算 float32 原始向量，差值应为 `(2048 - 1024) × 4 = 4096` 字节；真实索引还涉及图结构、元数据、量化和副本。题库 Q32 给出有假设条件的计算，不把它等同于索引实测大小。

### 9. 候选集内重排不能补回候选集外的文档

F 描述向量候选池内使用 BM25 重排。其关键词排序仍受候选池限制，不等于独立词法召回与向量召回的合并。Q31 展示两路召回的取舍；[Elastic 混合检索文档](https://www.elastic.co/docs/solutions/search/hybrid-search)提供 RRF 融合的官方参考。这里没有验证原项目的 Elasticsearch 请求或版本兼容性。

### 10. 个人经验与可复核结果分开

A、B 的成本和调用次数，E、G 的模型强弱判断，都依赖任务、时间、配置和计量口径。题库 Q36—Q40 改用评测、调用日志和验收结果组织答案。不把作者经历改写成读者自己的项目成果，也不凭文章标题承诺面试通过。

## 一手资料索引

| 资料 | 用途 |
| --- | --- |
| [ReAct 论文](https://arxiv.org/abs/2210.03629) | 推理与行动交替的概念来源 |
| [Building effective agents](https://www.anthropic.com/research/building-effective-agents) | Workflow、Agent 和编排模式 |
| [Writing effective tools](https://www.anthropic.com/research/writing-tools-for-agents) | 工具描述、结果设计与评测 |
| [Agent Skills](https://agentskills.io/home) | 技能包组成；脚本、参考资料可以随包提供 |
| [Context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) | 上下文选择、压缩与按需检索 |
| [Agent evals](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) | 轨迹与环境最终状态的区别 |
| [幂等与安全重试](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) | 超时、重复请求及副作用控制 |

资料页面会更新。涉及具体 SDK、命令、协议字段或默认值时，应再对照实际安装版本；本次交付是面试学习材料，不是上述项目的部署或源码审计报告。
