# 001 · Awesome

[返回排名与横向对比](README.md) · 资源策展 · [sindresorhus/awesome](https://github.com/sindresorhus/awesome) · **551,328 Stars**（2026-12-12） · [查找本项目原文](official-docs.html#001)

适合已经知道主题、想找到一组可靠入口的开发者。这里最值得看的是维护者怎样决定某个链接值不值得占据读者的注意力。

## 读者如何使用

1. 从平台或语言进入子清单。例如 Linux 下可以继续找容器和 eBPF，读者不必先记住具体仓库名。
2. 上层索引说明主题，把工具细节交给各专题的维护者。遇到快速变化的工具，读者还需要在下游核对版本。
3. 提交模板要求说明主题和收录理由、查重并筛选条目。模板能说明审核标准，不能据此推断当前投稿一定开放或会被及时处理。

依据为[仓库首页](https://github.com/sindresorhus/awesome/blob/bc98e517ddca672f55f9857d714fc3ea3c3540b2/readme.md)和[清单收录规则](https://github.com/sindresorhus/awesome/blob/bc98e517ddca672f55f9857d714fc3ea3c3540b2/pull_request_template.md)。链接固定在默认分支 2026-09-02 的提交。

## 一条资源怎样成为公开推荐

| 谁在做选择 | 手上的材料 | 应该走向哪里 |
| --- | --- | --- |
| 想选工具的读者 | 总表的主题、简述和相邻分类 | 先进入专项清单，再去工具原站核实使用条件 |
| 只想补一个工具的人 | [贡献说明](https://github.com/sindresorhus/awesome/blob/bc98e517ddca672f55f9857d714fc3ea3c3540b2/contributing.md)区分增补条目和新建清单 | 去负责该主题的下游仓库，避免总表重复列工具 |
| 准备创建清单的人 | [策展原则](https://github.com/sindresorhus/awesome/blob/bc98e517ddca672f55f9857d714fc3ea3c3540b2/awesome.md)要求有人愿意推荐，[创建指南](https://github.com/sindresorhus/awesome/blob/bc98e517ddca672f55f9857d714fc3ea3c3540b2/create-list.md)要求查重、先维护至少 30 天 | 已有同类时优先共建，独立成题后再申请收录 |

这里有两次审核。专项维护者判断工具是否值得用，总表维护者判断这个主题是否值得独占一个入口。模板还要求投稿者参与其他 PR 的评审。调研时[项目简介](https://github.com/sindresorhus/awesome)提示暂时关闭 PR，阅读、筹备清单和实际提交应分别看待。

## 从 Markdown 变更到检查结果

[工作流](https://github.com/sindresorhus/awesome/blob/bc98e517ddca672f55f9857d714fc3ea3c3540b2/.github/workflows/main.yml)只在指向 main、涉及主清单的 PR 上安排检查。[脚本](https://github.com/sindresorhus/awesome/blob/bc98e517ddca672f55f9857d714fc3ea3c3540b2/.github/workflows/repo_linter.sh)查看差异的新增行，提取带有 `#readme` 的地址，去掉后缀后克隆候选仓库，在其中运行 awesome-lint。没有匹配链接时只输出提示。改一行推荐理由和新增一个仓库，经过的检查就可能不同。

因此审阅界面值得分别显示「是否找到检查对象」「格式结果」「推荐依据」。若候选清单只是把同一批旧链接换了标题，自动检查即使成功，仍需人回答它为谁省去了哪一步筛选。

## 与本站及同类项目的异同

本站的 [AI 资源目录](../../documents/awesome/ai/README.md) 也先分主题。[Coding 清单](../../documents/awesome/ai/coding.md) 同时列出规范、规则和编辑工具，部分条目只有名称和链接。本站能再往前走一步，把工具连到站内实践。

**对照 [科技爱好者周刊](009-weekly.md)**　Awesome 按主题回答“该去哪找”，周刊按时间回答“本周有什么变化”。同一工具可以先进入一期摘要，验证过再留在长期清单。

## 可以在本站试什么

Coding 页已有三种任务入口。下一步给同一任务下的两个候选工具各补一个用例、最后核对日期和失效时的替代入口。新条目若与已有条目解决同一问题，先说明选择差异。

**验收方式**　遮住项目名后，读者仍能根据描述选出适合任务的一项，并说明放弃另外两项的理由。
