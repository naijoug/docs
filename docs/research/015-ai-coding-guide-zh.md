# 015 · 老金的 AI 编程与办公教程

[返回排名与横向对比](README.md) · AI 实操与验证 · [KimYx0207/AI-Coding-Guide-Zh](https://github.com/KimYx0207/AI-Coding-Guide-Zh) · **6,622 Stars**（2026-12-12） · [查找本项目原文](official-docs.html#015)

这是样本中 Stars 最少、却很适合本站 AI 审查内容的一项。它把“你怎么知道助手真的修好了”变成可以自己重做的小任务。

## 读者如何使用

1. 首页先让读者选任务，如修复空列表进度、检查表格或核对记录。尚未确定工具时也能从简单材料开始。
2. Codex 练习将空列表显示 NaN% 的问题限定为显示 0%。Claude Code 课程共用原始材料，读者可以从相同起点比较两种操作方式。
3. 教程要求保留初始提交和待审阅的修复差异。读者能对照原始文件与结果，分辨助手的描述、实际改动和已经验证的行为。

依据为[仓库首页](https://github.com/KimYx0207/AI-Coding-Guide-Zh/blob/d8b2944927d1a6099236b11a0db31c3253af1983/README.md)和[Codex 桌面修复练习](https://github.com/KimYx0207/AI-Coding-Guide-Zh/blob/d8b2944927d1a6099236b11a0db31c3253af1983/docs/codex/CX-02-Codex-App%E6%A1%8C%E9%9D%A2%E5%B7%A5%E4%BD%9C%E6%B5%81%E5%AE%8C%E6%95%B4%E6%8C%87%E5%8D%97.md)。链接固定在默认分支 2026-12-12 的提交。

## 从一份输入开始，区分三种验证

首页的六套课程覆盖 Claude Code、Codex、WorkBuddy、Grok Bot、豆包工作和 DSH。[旧版归档](https://github.com/KimYx0207/AI-Coding-Guide-Zh/blob/d8b2944927d1a6099236b11a0db31c3253af1983/docs/%E5%81%9C%E6%AD%A2%E7%BB%B4%E6%8A%A4/README.md)单独说明 OpenClaw 教程的维护状态。选择练习时先看要核对的结果，再选使用哪个助手。

| 任务 | 可重复使用的材料 | 什么结果会让人误以为已完成 |
| --- | --- | --- |
| 修代码 | [进度函数](https://github.com/KimYx0207/AI-Coding-Guide-Zh/blob/d8b2944927d1a6099236b11a0db31c3253af1983/examples/progress-lab/progress.cjs)与[断言](https://github.com/KimYx0207/AI-Coding-Guide-Zh/blob/d8b2944927d1a6099236b11a0db31c3253af1983/examples/progress-lab/progress.test.cjs) | 半数完成时正确，但空列表仍显示 NaN。还要覆盖全完成与取整 |
| 核数字 | [报名表课程](https://github.com/KimYx0207/AI-Coding-Guide-Zh/blob/d8b2944927d1a6099236b11a0db31c3253af1983/docs/doubao-work/DW-03-%E8%A1%A8%E6%A0%BC%E4%B8%8E%E6%B1%87%E6%8A%A5.md)和[数据文件](https://github.com/KimYx0207/AI-Coding-Guide-Zh/blob/d8b2944927d1a6099236b11a0db31c3253af1983/examples/office-lab/events.csv) | 把两场百分比平均得到 70%。实际出席 9 + 15 人，报名 10 + 30 人，总体是 60% |
| 复核助手输出 | [编程练习说明](https://github.com/KimYx0207/AI-Coding-Guide-Zh/blob/d8b2944927d1a6099236b11a0db31c3253af1983/examples/ai-coding-lab/README.md)与[样本](https://github.com/KimYx0207/AI-Coding-Guide-Zh/blob/d8b2944927d1a6099236b11a0db31c3253af1983/examples/ai-coding-lab/cases.json) | `orders-net` 合计 8,000 分完全正确，但漏报实收未知的 O2，答案仍然不完整 |

## 评分器怎样区分答错和无法评分

[评估入口](https://github.com/KimYx0207/AI-Coding-Guide-Zh/blob/d8b2944927d1a6099236b11a0db31c3253af1983/examples/ai-coding-lab/evaluate.cjs)接收题号和候选 JSON，按 ID 取预期值并深比较，不执行候选程序。返回码 0 表示匹配，1 表示值不匹配，2 表示无法正常评分，例如题号未知或 JSON 损坏。页面应分别提示“检查待核对项”和“检查提交格式”，避免把后者算成能力错误。

[自检脚本](https://github.com/KimYx0207/AI-Coding-Guide-Zh/blob/d8b2944927d1a6099236b11a0db31c3253af1983/examples/ai-coding-lab/check.cjs)另行比较参考实现与固定答案，尝试构造错误输入，并核对原始材料未被修改。[持续集成](https://github.com/KimYx0207/AI-Coding-Guide-Zh/blob/d8b2944927d1a6099236b11a0db31c3253af1983/.github/workflows/docs.yml)在 Windows 与 Ubuntu 上组合文档检查、单元测试和离线练习。

**本轮复现**　在原提交用本地 Node.js 26.13.0 运行 `node examples/ai-coding-lab/check.cjs`，10 题、73 项检查通过。另运行 `node examples/progress-lab/progress.test.cjs`，在第 5 行复现 `NaN !== 0`。这是原样保留的教学起点。没有调用模型，也没有用这些结果评判哪款助手更强。

## 与本站及同类项目的异同

本站已有[断链失败练习](../../documents/trending/ai/06-agentic-coding/failure-output-driven-ai-coding-drill.md)、[PR 最小审查入口](../../documents/trending/ai/06-agentic-coding/ai-generated-pr-review-entry.md)和 [PR 模板](../../.github/pull_request_template.md)。练习现在会自行创建临时样本并在结束后清理（原模拟审查样板报告已随 2026-12 清理移除）。

**对照 [鱼皮 AI 指南](012-ai-guide.md)**　鱼皮 AI 指南适合选工具和选项目，这里控制输入不变、比较产出。本站若以审查为目标，可以固定同一处缺陷，换人或换工具验证判断是否一致。

## 可以在本站试什么

现有练习已要求思考题意被换掉时的结果。下一步把这道追问做成可重复运行的样本，给第 26 题配一个结构合法的第 80 题引用。让读者交出预期题号、实际题号、命令结果和判断依据，分别标出检查器能判定和需人工核对的部分。

**验收方式**　交付记录要列出命令、错误位置、修复差异和仍需人工核对的内容。读者能解释为什么文件检查通过仍不能证明片段正确。
