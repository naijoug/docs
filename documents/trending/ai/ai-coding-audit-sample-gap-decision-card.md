---
title: AI 编程审查样本缺口决策卡
icon: signs-post

index: true
order: 29

---

# AI 编程审查样本缺口决策卡

当 AI 编程审查还没有真实 PR、失败命令、agent log 或脱敏 final report 时，不要继续扩服务页、报价页或案例页。先判断当前缺口是哪一种，并把下一步压缩成一个可执行动作。

<!-- more -->

## 先确认不是“内容生产冲动”

如果本轮只能做下面任意一件事，就不要把它记成市场验证：

- 又写了一篇方法论，但没有新的样本来源；
- 又改了一版服务说明，但没有人提供证据；
- 又整理了一张模板，但没人用它提交材料；
- 只看到点赞、收藏或泛泛赞同，没有 `Command status`、`Workspace status`、`Risk summary`、`Agent claim`、`Change scope`。

这时本轮目标应改成：拿到一个更小的证据字段，或明确停止当前实验。

## 样本缺口决策表

| 当前状态 | 最小下一步 | 可交付物 | 判断 |
| --- | --- | --- | --- |
| 没有发布渠道 | 选一个真实开发者会看到的渠道，发布一次只征集样本的短 CTA | 一条短帖或 README CTA | `Narrow` 到渠道验证 |
| 有互动但无证据 | 回复对方，只请求 5 项字段中最容易补的一项 | `Next evidence needed` 回复 | `Narrow` 到证据字段 |
| 有失败描述但无命令 | 请求命令、exit code、运行目录和失败片段 | 证据请求消息 | `Narrow` 到 command status |
| 有 repo/PR 但授权不清 | 先确认只读范围、不可触碰路径和公开边界 | scope snapshot | 授权明确才 `Continue` |
| 有样本但过大 | 只选一个目录、一次 agent turn 或一个失败命令 | 30-60 分钟只读报告范围 | `Narrow` 到首份报告 |
| 多轮仍无样本 | 停止扩写审查资产，切换到另一个可本地验证的小实验 | 实验切换记录 | `Switch` |

## 15 分钟执行版

1. 打开 [AI 编程审查路线图](ai-coding-audit-roadmap.md)，只看“真实样本回填占位表”。
2. 对照上表选一个缺口，不同时补多个字段。
3. 写出一条下一步动作：
   - `Ask`：向一个具体人或渠道请求一个字段；
   - `Inspect`：只读查看一个已授权样本；
   - `Narrow`：把样本缩到一个路径、一个命令或一个 agent turn；
   - `Switch`：停止扩写，转到新的收入实验。
4. 把结果写进 [AI 编程审查 Audit Result 记录表](ai-coding-audit-result-log-template.md) 或私有记录。
5. 只有出现可复核证据时，才进入 [AI 编程审查样本到首份报告清单](ai-coding-audit-intake-to-first-report.md)。

## 输出模板

```markdown
## Sample Gap Decision

- Current gap: no channel / no evidence / no command / unclear authorization / too broad / no signal
- Next action: Ask / Inspect / Narrow / Switch
- One field requested or inspected:
- Public boundary:
- Stop condition:
- Next review time:
```

## Stop 条件

出现任意情况就不要继续包装成服务进展：

- 连续两轮只新增文档，没有新增样本来源或证据字段；
- 对方需要你接生产权限、密钥或完整私有仓库才愿意继续；
- 脱敏后无法保留命令、路径类型、失败形态或 agent 声明；
- 当前 offer 只能靠假想案例说明价值。

Stop 不是失败，而是避免把未经验证的服务资产越写越厚。下一步应回到 [AI 程序员每周收入实验规划器](ai-programmer-weekly-experiment-planner.md)，选择能在本地运行、能被复核、能在一周内得到反馈的小实验。
