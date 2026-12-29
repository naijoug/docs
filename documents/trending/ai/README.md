---
title: 人工智能
icon: robot

index: false

---

<!-- more -->

## catalog

### 模型原理与推理成本

- [Token、分词与上下文预算](token-context-budget.md)
- [Embedding 与相似度检索](embedding-similarity.md)
- [Transformer 与自注意力的计算过程](attention-transformer.md)
- [下一词元训练与生成采样](training-and-sampling.md)
- [Prefill、KV Cache 与首字延迟](prefill-kv-cache.md)

### 检索、工具与评测

- [RAG 分块、引用与索引更新](rag-chunking.md)
- [关键词、向量召回与重排](hybrid-retrieval.md)
- [结构化输出与工具调用的执行边界](structured-tool-calls.md)
- [Agent 的任务状态与中断恢复](agent-state-recovery.md)
- [AI 问答评测与错误归因](answer-evaluation.md)
- [模型路由、延迟与有效回答成本](model-routing-cost.md)
- [离线检索实验 · 资料找对了，回答为何还会错](offline-rag-lab.md)

### 资源与工程实践

- [AI Awesome](../../awesome/ai/)
- [AI 综合资源](../../awesome/ai/resources.md)
- [Agent 工作流设计](agent-workflow.md)
- [Agent 工程面试 40 题](agent-interview-questions.md)
- [Agent 面试题来源与核查说明](agent-interview-sources.md)
- [AI 编程验证优先工作流](verification-first-ai-coding.md)
- [AI 程序员资产飞轮](ai-programmer-asset-flywheel.md)
- [AI 程序员刻意练习闭环](ai-programmer-deliberate-practice-loop.md)
- [AI 程序员证据卡循环](ai-programmer-evidence-card-loop.md)
- [AI 程序员刻意练习卡片填写样例](ai-programmer-deliberate-practice-card-example.md)
- [AI 程序员脚本改动练习样例](ai-programmer-script-change-drill-example.md)
- [AI 编程中的假设-验证教程](human-hypothesis-validation-ai-coding.md)
- [失败输出驱动的 AI 编程练习样例](failure-output-driven-ai-coding-drill.md)
- [AI 程序员真实边界任务雷达](real-boundary-task-radar.md)
- [Monorepo 测试入口漂移检查](monorepo-test-entrypoint-drift.md)
- [Standalone Test Runner 自动发现清单](standalone-test-runner-auto-discovery.md)
- [Helper Extraction Before DOM Dependency](helper-extraction-before-dom-dependency.md)
- [双角色 E2E Helper 契约](dual-role-e2e-helper-contract.md)
- [Spec Drawer E2E Acceptance Contract](spec-drawer-e2e-acceptance-contract.md)
- [依赖变更命令审批清单](dependency-mutation-approval-checklist.md)
- [Role State Acceptance Checklist](role-state-acceptance-checklist.md)
- [把 Agent 心跳沉淀成付费 Offer](heartbeat-to-paid-offer.md)
- [AI 程序员每周收入实验规划器](ai-programmer-weekly-experiment-planner.md)
- [AI 程序员每周实验卡片填写样例](ai-programmer-weekly-experiment-card-proof-artifact-example.md)
- [渠道未授权时的收入实验切换卡](income-experiment-switch-without-channel.md)
- [无链接先验证：没有支付入口时的产品首发动作](no-link-validation-before-launch.md)
- [单渠道 Offer 发布 Preflight](single-channel-offer-publish-preflight.md)
- [本地可验证 Proof Artifact 清单](local-verifiable-proof-artifact.md)
- [Agent Cron 的脏工作区边界](agent-cron-dirty-worktree-boundary.md)
- [Agent Cron 交付预算卡](agent-cron-delivery-budget-card.md)
- [Agent Cron 日切换交接卡](agent-cron-day-rollover-handoff.md)
- [Pre-publish Authorization Boundary](pre-publish-authorization-boundary.md)
- [Readiness Field Contract](readiness-field-contract.md)
- [多 Agent 会话控制台检查卡](multi-session-agent-control-plane.md)
- [Agent Cron 工作日志资产提取器](agent-cron-worklog-asset-extractor.md)
- [从项目实现到可复用资产](project-implementation-to-reusable-asset.md)
- [Agent Cron 规划-执行-验证闭环](agent-cron-planning-execution-verification-loop.md)
- [Agent Cron 未提交接力路径分诊](agent-cron-uncommitted-continuation-triage.md)
- [Unknown Dirty 时先切到安全资产](unknown-dirty-pivot-to-safe-asset.md)
- [Format Churn 先隔离再审内容](format-churn-before-content-review.md)
- [结构压缩不丢操作细节](structure-compression-keeps-operational-detail.md)
- [术语漂移审计：同一概念多名并存的排查与收口](terminology-drift-audit.md)
- [发布前终检：六项格式扫描与引用真实性审计](pre-release-final-check.md)
- [跨仓库引用审计：归档重构后的悬空引用排查与门禁化](cross-repo-skill-reference-audit.md)
- [编辑后锚点断言：用一行 Python 验证改动是否真的落盘](post-edit-anchor-assertions.md)
- [Agent 并发写警告处置卡：从警告到三态判定](concurrent-write-warning-adjudication.md)
- [Agent harness 选型卡：先选容器再选模型](agent-harness-selection-over-model.md)
- [脚本半与人工半：把人工阻塞拆成可机器推进的一半](script-half-human-half-task-split.md)
- [长跑 Agent 的两个防抖守卫：未推送备份债与瞬时失败误判](long-running-agent-debounce-guards.md)
- [交付物打包不污染输出目录](delivery-package-output-cleanliness.md)
- [测试契约先数据化再扩分支](test-contract-decision-table.md)
- [Agent 任务先写权限与证据卡](agent-task-permission-evidence-card.md)
- [Agent 交接回执模板](agent-handoff-receipt-template.md)
- [AI 文档改动 Proof Checker](ai-doc-change-proof-checker.md)
- [changed-from HEAD 文档改动 Preflight](changed-from-head-docs-preflight.md)
- [Content-only 文档 Proof Gate](content-only-docs-proof-gate.md)
- [AI 文档 Proof Checker 采纳记录](ai-doc-change-proof-adoption-log.md)
- [先确认 Green Baseline，再切换资产任务](green-baseline-before-asset-switch.md)
- [先做有界探针，再写 Workaround](bounded-probe-before-workaround.md)
- [Trigger Examples 进入 Eval 的格式规范](trigger-examples-eval-format.md)
- [Trigger Examples JSONL 抽样质量检查](trigger-examples-jsonl-quality-check.md)
- [Trigger Examples Adapter Score 闭环](trigger-examples-adapter-score-loop.md)
- [Trigger 规则收窄闭环](trigger-rule-tightening-loop.md)
- [AI 编程审查路线图](ai-coding-audit-roadmap.md)（没有真实样本前先跑下面的 30 分钟实验，不要直接扩服务页）
- [AI 编程审查样本缺口决策卡](ai-coding-audit-sample-gap-decision-card.md)
- [30 分钟 AI 编程审查收入实验](thirty-minute-ai-coding-audit-income-experiment.md)
- [AI 编程审查 Audit Result 记录表](ai-coding-audit-result-log-template.md)
- [AI 编程审查 Audit Result 填写样例](ai-coding-audit-result-log-filled-example.md)
- [AI 编程审查实验切换清单](ai-coding-audit-experiment-switch.md)
- [AI 编程审查服务交付指南](ai-coding-audit-service.md)
- [AI 编程审查发布后观察清单](ai-coding-audit-publish-observation-runbook.md)
- [AI 编程审查发布后观察样例](ai-coding-audit-observation-example.md)
- [AI 编程审查观察到执行技能清单](ai-coding-audit-observation-to-skill-checklist.md)
- [AI 编程审查技能复用演示](ai-coding-audit-skill-reuse-demo.md)
- [AI 编程审查一页纸填写样例](ai-coding-audit-one-pager-filled-example.md)
- [AI 编程审查证据收集请求模板](ai-coding-audit-evidence-request-template.md)
- [AI 编程审查最小证据闭环](ai-coding-audit-minimum-evidence-loop.md)
- [下一条安全命令梯](next-safe-command-ladder.md)
- [AI 编程审查样板报告](ai-coding-audit-mock-report.md)
- [AI 编程审查样本到首份报告清单](ai-coding-audit-intake-to-first-report.md)
- [AI 编程审查报价梯度与升级边界](ai-coding-audit-pricing-ladder.md)
- [AI 编程审查首次回复模板](ai-coding-audit-first-reply-template.md)
- [AI 编程审查红旗分诊卡](ai-coding-audit-red-flag-triage.md)
- [AI 编程审查 Issue 到 PR 交接说明](ai-coding-audit-issue-to-pr-handoff.md)
- [匿名 AI 编程审查案例骨架](anonymous-ai-coding-audit-case-skeleton.md)
- [AI 编程审查样本征集模板](ai-coding-audit-sample-request.md)
- [AI 生成 PR 的最小审查入口](ai-generated-pr-review-entry.md)
- [2026 Agentic Coding 实战最佳实践](agentic-coding-2026.md)
- [AI 编程上下文工程实战指南](context-engineering-for-ai-coding.md)
- [2026 AI Agent 开发入门指南](agent-development-2026.md)
- [2026 提示词工程高级技巧](advanced-prompt-engineering-2026.md)
- [2026 本地大模型部署实战](local-llm-deployment-2026.md)
- [2026 AI 工具全景图](ai-tools-landscape-2026.md)
- [AI 编程 Agent 工具引入评分卡](ai-coding-agent-tool-intake-scorecard.md)
- [2026 AI Agent 个人效率系统实战指南](ai-agent-productivity-system-2026.md)
- [Agent 上线前 90 分钟审查模板](agent-release-90-minute-review-template.md)
- [Agent 发布证据字段映射表](agent-release-evidence-field-map.md)
- [AI 趋势日报新鲜度门禁](ai-daily-freshness-gate.md)
- [测试 Fixture 失败语义化](test-fixture-failure-semantics.md)
- [解析链路测试优先级梯](parser-layer-test-ladder.md)
- [薄 API 边界测试地图](thin-api-boundary-test-map.md)
- [Agent Cron 下一块选择矩阵](agent-cron-next-slice-switchboard.md)
- [Agent Cron 接力点过期衰减卡](agent-cron-stale-handoff-decay.md)
- [Agent Preflight 脚本测试模板](agent-preflight-script-test-template.md)
- [Agent Cron 门禁自测覆盖矩阵](agent-cron-gate-selftest-coverage-matrix.md)
- [长文引文流水验证法](long-form-quotation-verification-pipeline.md)
- [Skill Metadata Gate Before Linker](skill-metadata-gate-before-linker.md)
- [历史快照标签先于当前配置反查](historical-snapshot-labels-before-current-lookup.md)
- [Draft Manifest 先于 Release Gate](draft-manifest-before-release-gate.md)
- [Expected Failure 也是交付物](expected-failure-contract.md)
- [验证后生成文件 Diff 隔离卡](generated-diff-quarantine-after-verification.md)
- [生成验证产物先隔离再读状态](generated-artifact-quarantine-before-status.md)
- [其他 Agent Summary 边界卡](foreign-agent-summary-boundary.md)

## 从团队资料库开始练习

- **只有 20 分钟**　运行[离线检索实验](offline-rag-lab.md)，用同一个问题重现证据缺失、回答遗漏和结论错误。
- **想理解生成过程**　先手算注意力权重，再改变采样温度，最后把输入长度翻倍，算出 KV 缓存的增量。
- **准备做完整功能**　从[上传资料](../../backend/service/resumable-upload.md)到[流式回答](../../backend/service/chat-stream.md)，分别模拟文档换版、成员退出和回答断线。再用 [Agent 面试题](agent-interview-questions.md)第 29 至 37 题复盘。

## 30-minute AI coding audit entry

如果只是想马上验证一次 AI 编程审查机会，不要先读完整资料库。先按 [30 分钟 AI 编程审查收入实验](thirty-minute-ai-coding-audit-income-experiment.md) 发出一次只收样本的 CTA，再用下面这条最短路径跑一轮：

0. **先看闭环**：如果不知道该从哪里进入，先用 [AI 编程审查最小证据闭环](ai-coding-audit-minimum-evidence-loop.md) 判断当前处于找样本、补证据、交付首份报告还是停止。
1. **找样本**：复制 [AI 编程审查样本征集模板](ai-coding-audit-sample-request.md)，只要求对方提供一个 PR、一次失败命令、一段 agent log 或一份脱敏 final report。
2. **收束回复**：用 [AI 编程审查首次回复模板](ai-coding-audit-first-reply-template.md) 把“我们也遇到过”收束成目标、范围、证据、公开边界和期望输出；如果对方只给痛点原话或截图，先发 [AI 编程审查证据收集请求模板](ai-coding-audit-evidence-request-template.md)，只追 5 个最小证据。
3. **交付首份报告**：按 [AI 编程审查样本到首份报告清单](ai-coding-audit-intake-to-first-report.md) 做 30-60 分钟只读审查；如果发现超过三条，先用 [AI 编程审查红旗分诊卡](ai-coding-audit-red-flag-triage.md) 压成 P0 / P1 / P2，再写 1 页报告；证据不足时只交付 `Next evidence needed`。
4. **判断下一步**：用 `Continue / Narrow / Stop` 记录是否进入 PR 审查、缩小样本范围或停止；公开前先走本页的 evidence boundary checkpoint。
5. **观察信号**：先用 [AI 编程审查 Audit Result 记录表](ai-coding-audit-result-log-template.md) 记录单轮渠道、输入证据、公开边界、交付物和 `Continue / Narrow / Stop`；如果证据请求后仍不足，照着 [AI 编程审查 Audit Result 填写样例](ai-coding-audit-result-log-filled-example.md) 写成 `Narrow`。发布后再用 [AI 编程审查发布后观察清单](ai-coding-audit-publish-observation-runbook.md) 记录痛点原话、证据形状、公开边界和 `Next evidence needed`；不知道如何写第一条时，照着 [AI 编程审查发布后观察样例](ai-coding-audit-observation-example.md) 先判断 `Narrow`，不要只看点赞数。
6. **沉淀资产**：如果同类问题重复出现，再回到 [AI 编程审查路线图](ai-coding-audit-roadmap.md)、[AI 程序员资产飞轮](ai-programmer-asset-flywheel.md) 和 [AI 编程审查观察到执行技能清单](ai-coding-audit-observation-to-skill-checklist.md)，判断是否升级为文章、模板、技能、书稿卡片或服务 offer。

这条入口的判断标准是“是否拿到真实可复核证据并交付下一步”，不是点赞、收藏或路线图完整度。

如果连续多轮都没有发布渠道、真实样本或反馈证据，先走 [AI 编程审查实验切换清单](ai-coding-audit-experiment-switch.md)：能拿到证据就 `Continue`，只能验证单点就 `Narrow`；如果只有一条脱敏 `Narrow` 记录，下一步只能索取真实失败命令、exit code、PR / Issue 链接或发布渠道，拿不到就把当前资产封存并 `Switch` 到另一个可验证的小实验，避免继续堆文档。

切换到新实验时，不要只换一个更大的想法。先用 [AI 程序员每周收入实验规划器](ai-programmer-weekly-experiment-planner.md) 写清本周约束、候选实验、最小交付物、验证方式和停止条件，优先选择能在本地运行、能提交、能被别人复核的小闭环。

## AI document change preflight

修改本目录的 AI 工作流、收入实验、审查样板或跨目录链接时，先把改动当作一次小实验处理：

1. **改前跑轻量检查**：对准备修改的入口页、长文或跨目录链接目标执行 `python3 scripts/check-markdown-proof.py documents/trending/ai/README.md ...`，确认当前文件没有已知断链、frontmatter 或绝对路径问题。
2. **只记录可复查结果**：如果 checker 通过，把命令和输出追加到 [AI 文档 Proof Checker 采纳记录](ai-doc-change-proof-adoption-log.md)；如果失败，先修最小问题，再考虑是否需要补回归测试。
3. **目录入口另跑覆盖 proof**：如果改了本页 `catalog` 或新增 AI 目录同级页面，追加 `python3 scripts/check-ai-catalog.py`，确认入口没有漏链、重复链接或指向缺失页面。
4. **不要让 checker 变万能 linter**：它负责快速兜底 markdown proof；涉及 sidebar、VuePress 插件或页面渲染时，仍然追加 `cd web/vuepress && npx -y pnpm@8.15.9 run docs:build`。

这条 preflight 的目标不是替代完整构建，而是在 agent 频繁改文档时，给“这次改动没有基础破损”留下可重复证据。

如果要把这轮实验写进书稿，优先参考 `books/tech-cards-handbook/chapters/ai-agent/thirty-minute-route-before-productizing.md`、`books/tech-cards-handbook/chapters/ai-agent/first-report-before-consulting.md`、`books/tech-cards-handbook/chapters/ai-agent/public-case-separates-facts-inferences-unverified.md` 和 `books/tech-cards-handbook/chapters/ai-agent/publish-feedback-needs-evidence-shape.md`：先抽象原则和反馈证据形状，再决定是否公开案例。

## pre-release audit path

上面的 AI document change preflight 面向单次小改动。书稿章节、系列文章或服务样板在正式发布前，按下面顺序做一轮可复核审计；每一步都对应一篇已实战验证的方法文：

1. **术语漂移**：用 [术语漂移审计](terminology-drift-audit.md) 找出同一概念多名并存的点位——先建分布图，再做桥接或改名决策，禁止无分布图的全局替换。
2. **格式与渲染**：用 [发布前终检](pre-release-final-check.md) 的六项格式扫描查表格列差、孤立竖线、绝对路径与断链；扫描命令必须先在自家文档实测再交付。
3. **引用真实性**：用 [跨仓库引用审计](cross-repo-skill-reference-audit.md) 对每条跨仓库引用做 target 存在/移动/归档三态判定，按 manifest 状态修复，修完把引用检查门禁化。
4. **改动落盘证明**：每一轮修改后用 [编辑后锚点断言](post-edit-anchor-assertions.md) 验证新句存在、旧句清零、既有锚点未破坏；断言 FAIL 时先审断言本身，再审内容。
5. **审计中的并发写**：审计进行中收到 [Agent 并发写警告](concurrent-write-warning-adjudication.md) 时，按 clean / mixed / clobbered 三态用 diff 取证处置，不要凭警告本身回滚。

这条路径的交付标准是"每个维度的结论都附带可重复执行的命令或断言"，而不是"又完整通读了一遍"。审计产出的方法如果重复出现，按 [AI 程序员资产飞轮](ai-programmer-asset-flywheel.md) 判断是否沉淀为书稿卡片或技能。

## long dirty diff review path

遇到大规模既有 dirty diff 时，不要把它当成一次普通“审校”。先按下面顺序做只读分诊，再决定是否接管：

1. **先划归属边界**：用 [Agent Cron 的脏工作区边界](agent-cron-dirty-worktree-boundary.md) 记录启动前 dirty path、本轮拥有 path、避开的 path 和 commit scope。
2. **隔离格式噪音**：如果 diff 里有标点、空白、换行、表格化或自动格式化，先读 [Format Churn 先隔离再审内容](format-churn-before-content-review.md)，把 format-only 与内容改写拆开。
3. **再审结构压缩**：如果多个小节被压成表格或 checklist，用 [结构压缩不丢操作细节](structure-compression-keeps-operational-detail.md) 对照输入、动作、验收标准、失败回退和证据五字段。
4. **最后写接力结论**：只读阶段只输出 `Observed / Kept / Missing / Next safe command`；只有能把 format-only、structure-only、content decision 拆成独立范围时，才进入实质修改。

这条路径适合书稿、长 runbook、agent notebook 和 AI 生成 PR 的接手审查：目标不是阻止改动，而是避免把“看起来更整齐”的大 diff 误提交成“内容已经审完”。

## AI-assisted PR review path

如果目标是审查 AI 生成的改动，不要从单篇文章随机阅读。按下面顺序走，能从工作流、验证、PR 入口、服务化样板一路串到可复用资产：

1. 先读 [Agent 工作流设计](agent-workflow.md)，确认 agent 的边界、工具调用和交接格式。
2. 再读 [AI 编程验证优先工作流](verification-first-ai-coding.md)，把验证失败、未验证项和下一条安全命令写成可接手记录。
3. 进入 [AI 生成 PR 的最小审查入口](ai-generated-pr-review-entry.md)，把 `git status --short`、接管文件、避开的 dirty path、验证梯和 `Continue / Narrow / Stop` 固定到 PR 审查入口。
4. 如果同一份样本出现多条发现，先用 [AI 编程审查红旗分诊卡](ai-coding-audit-red-flag-triage.md) 区分 P0 / P1 / P2，再决定是否进入普通 code review、补验证命令或暂停合并。
5. 如果要把它产品化，先读 [AI 编程审查路线图](ai-coding-audit-roadmap.md) 看完整路径，再读 [AI 编程审查服务交付指南](ai-coding-audit-service.md)，并用 [下一条安全命令梯](next-safe-command-ladder.md) 把“下一步先跑什么”写成可复核交付物。
6. 交付前用 [AI 编程审查样板报告](ai-coding-audit-mock-report.md) 压缩成客户可读的公开报告；内部执行时按 [下一条安全命令梯](next-safe-command-ladder.md) 的四步写法产出可复核交付物，避免 agent 只产出测试清单（原 `skills/skills/manual/review/next-safe-command-ladder/` 技能已于 2026-10-15 归档停用，方法保留在本页文章）。
7. 如果还没有真实授权样本，先用 [AI 编程审查样本征集模板](ai-coding-audit-sample-request.md) 获取候选回复；发布后用 [AI 编程审查发布后观察清单](ai-coding-audit-publish-observation-runbook.md) 记录痛点原话、证据形状和 `Continue / Narrow / Stop`。对方回复后，用 [AI 编程审查首次回复模板](ai-coding-audit-first-reply-template.md) 把热情回复收束成范围、证据、公开边界和期望输出，再用 [AI 编程审查样本到首份报告清单](ai-coding-audit-intake-to-first-report.md) 压缩成 30-60 分钟的只读报告。如果样本进入 PR，再用 [AI 编程审查 Issue 到 PR 交接说明](ai-coding-audit-issue-to-pr-handoff.md) 把 Issue 字段映射到 PR snapshot、ownership boundary、verification ladder 和 `Continue / Narrow / Stop`。最后用 [匿名 AI 编程审查案例骨架](anonymous-ai-coding-audit-case-skeleton.md) 做脱敏复盘，并回到 [AI 程序员资产飞轮](ai-programmer-asset-flywheel.md)，判断这次审查结果应该沉淀成文章、模板、技能还是书稿卡片。

## evidence boundary checkpoint

把一次 AI 编程审查写成公开内容前，先做证据边界检查，避免把审查记录包装成未经验证的结论：

- **先分层 claim**：把每条想公开的结论标成 `Fact`、`Inference`、`Unverified`、`Private` 或 `Stop`；没有证据的内容只能进入 `Next evidence needed`。
- **只公开证据形状**：命令、exit code、失败类型和脱敏后的路径可以保留；客户名、私有仓库、绝对路径、密钥、用户数据和未经授权截图要删除。
- **把停止条件写出来**：授权不清、脱敏后无法支撑结论、或验证链断裂时，不发布“真实案例”，改写成方法样板或征集样本的说明。
- **复用内部技能**：内部执行可先用 `skills/skills/manual/review/audit-evidence-boundary/` 做 claim 分层，再进入匿名案例写作。

这个 checkpoint 与 [匿名 AI 编程审查案例骨架](anonymous-ai-coding-audit-case-skeleton.md) 是同一条路径的发布前闸门：前者判断“能不能说”，后者组织“怎么安全地说”。

## concept

| abbr | full | description
| --- | --- | ---
| `NLP`     | Natural Language Processing           | 自然语言处理
| `LLMs`    | Large Language Models                 | 大语言模型
| `GLM`     | General Language Model                | 通用语言模型
| `LoRA`    | Low-Rank Adaptation of Large Language Models | 大语言模型的低秩适配
| `BERT`    | Bidirectional Encoder Representations from Transformers | 基于大规模无监督预训练的双向表示法
| `GPT`     | Generative Pre-trained Transformer    | 生成式预训练语言模型
| `LLaMA`   | Large Language Model Meta AI          | facebook 大语言模型
| `RNN`     | Recurrent Neural Network              | 循环神经网络
| `CNN`     | Convolutional Neural Network          | 卷积神经网络
| `ELMo`    | Embeddings from Language Models       | 上下文相关的词表示
| `SA`      | Self-Attention                        | 自注意力机制
| `F-FNN`   | Feed-Forward Neural Networks          | 前向神经网络
| `RC`      | Residual Connection                   | 残差连接
| `MLM`     | Masked Language Model                 | 掩码语言模型
| `NSP`     | Next Sentence Prediction              | 下一句预测
| `POS`     | Part of Speech                        | 词性
| `TF`      | Term Frequency                        | 词频
| `SW`      | Stop Words                            | 停用词
| `IDF`     | Inverse Document Frequency            | 逆文档频率
| `FT`      | Fine Tuning                           | 微调

## `TensorFlow` vs `PyTorch` vs  `Jax`

- [TensorFlow](https://github.com/tensorflow/tensorflow)
    > An Open Source Machine Learning Framework for Everyone
- [PyTorch](https://github.com/pytorch/pytorch)
    > Tensors and Dynamic neural networks in Python with strong GPU acceleration
- [Jax](https://github.com/google/jax)
    > Composable transformations of Python+NumPy programs: differentiate, vectorize, JIT to GPU/TPU, and more

## `Transformer` vs `RNN` vs `CNN`

| 架构 | 信息如何传递 | 理解模型时可以问什么 |
| --- | --- | --- |
| Transformer | 注意力在可见位置间组合信息，配合前馈网络等模块 | 哪些位置彼此可见？上下文变长要保存哪些状态？ |
| RNN | 按序更新隐藏状态，后一步使用前一步的结果 | 很早的输入如何影响最后一步？ |
| CNN | 卷积核在局部范围共享权重，堆叠后扩大感受野 | 需要多少层才能覆盖目标范围？ |

用[三个位置的自注意力计算](attention-transformer.md)观察键和值的不同作用，再读[下一词元预测](training-and-sampling.md)。
