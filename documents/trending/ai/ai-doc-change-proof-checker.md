---
title: AI 文档改动 Proof Checker
icon: list-check

index: true
order: 40

---

# AI 文档改动 Proof Checker

AI 协作写文档时，最容易把“写完了”误判成“可交付”：链接可能失效，frontmatter 可能缺字段，summary 里可能带入本机用户目录绝对路径。这个小检查器把发布前的最低证据链收束成一条可运行命令。

<!-- more -->

## 适用场景

- 新增或修改 `documents/trending/ai/` 下的教程、模板、实验记录；
- cron/agent 本轮只改了少量 markdown，需要一个比“人工扫一眼”更可复核的 proof；
- 还没有外部反馈，但希望留下下次可以重复运行的本地验证资产。

它不是完整 markdown linter，也不替代 VuePress 构建；它检查以下基础问题：

1. 发布源 `documents/` 下的 Markdown 是否有 YAML frontmatter；根目录指南、GitHub 模板、计划等不强制文章元数据；
2. 发布文章的 frontmatter 是否包含 `title`；
3. 正文中的本地 markdown 链接、图片链接和引用式链接是否能解析到真实文件、目录 `README.md` 或同名 `.md`；不会把只有目录存在但缺少 README 的链接误判为通过；引用式链接允许最多 3 个前导空格的定义写法；
4. VuePress `<!-- @include: ... -->` 引用能否找到源文件。对题库还会核对片段名和起止标记，内置别名为 `@leetcode`。
5. 内容中是否误写本机用户目录绝对路径；
6. 指定的检查目标是否真实存在，避免 typo 造成 `checked 0 file(s)` 的假绿灯；
7. 使用 `--changed-from` 时，检查工作区相对某个 git ref 的 Markdown 差异，并补上 untracked Markdown；这包含既有脏文件，不自动识别本轮 ownership；
8. 使用 `--exclude` 时，从检查集合中剔除匹配的 root-relative glob，避免把明确不属于本轮的脏工作区文件混入 proof。

## 使用方式

脚本源码放在 [scripts/check-markdown-proof.py](https://github.com/naijoug/docs/blob/main/scripts/check-markdown-proof.py)。在 `docs/` 仓库内运行：

```bash
python3 scripts/check-markdown-proof.py
```

默认检查 `documents/trending/ai/`。也可以指定文件或目录：

```bash
python3 scripts/check-markdown-proof.py documents/trending/ai/README.md
python3 scripts/check-markdown-proof.py AGENTS.md README.md .github/pull_request_template.md
```

选中的所有文件都检查本地链接、include 文件目标和本机路径。根目录指南免除文章 frontmatter/title 要求。检查器不验证外链、普通 Markdown 标题锚点、完整 YAML 语义或 VuePress 的全部站点路径映射。

只想检查当前分支相对某个 git ref 的 markdown 改动时，使用 `--changed-from`：

```bash
python3 scripts/check-markdown-proof.py --changed-from HEAD
```

这个模式会忽略非 markdown 改动，覆盖已跟踪文件的新增、修改和重命名，也会通过 `git ls-files --others --exclude-standard` 补上未暂存的新 markdown；在没有 markdown 文件变更时以 exit 2 失败，避免“本轮其实没检查任何文档”的假绿灯。新增页面 + 修改目录入口的固定用法见 [changed-from HEAD 文档改动 Preflight](changed-from-head-docs-preflight.md)。

`HEAD` 只适用于尚未提交的改动。检查已提交分支时，先确认实际目标分支，再将对应 merge-base 提交传给 `--changed-from <base-commit>`。显式文件列表与 `--changed-from` 是互斥范围，混用会以 exit 2 报错，避免文件参数被悄悄忽略。删除或重命名还应跑完整 `documents/` 检查，才能发现未修改页面指向旧路径的链接。

如果仓库里有明确不属于本轮、但暂时不能接管的脏 markdown，可以追加一个或多个 `--exclude`。排除规则按仓库根目录相对 POSIX path 和文件名做 glob 匹配；它只适合“已确认不是本轮交付”的文件，不能用来隐藏本轮改坏的文档：

```bash
python3 scripts/check-markdown-proof.py --changed-from HEAD --exclude AGENTS.md
python3 scripts/check-markdown-proof.py --changed-from HEAD --exclude 'summaries/**' --exclude 'drafts/*.md'
```

如果 final report 或 notebook 需要证明“这次到底检查了哪些文件”，追加 `--list-files`，让输出先列出实际检查集合，再给出通过/失败结果：

```bash
python3 scripts/check-markdown-proof.py --changed-from HEAD --exclude AGENTS.md --list-files
```

这对 dirty worktree 尤其有用：`checked 2 file(s)` 只能证明数量，`--list-files` 能证明被排除的旧脏文件没有混进本轮 proof，也能发现本轮新增页面是否真的进入了检查集合。

如果需要从其他目录调用，显式传入仓库根目录：

```bash
python3 scripts/check-markdown-proof.py --root docs documents/trending/ai
```

通过时输出类似：

```text
markdown proof ok: checked 25 file(s)
```

失败时会列出相对路径、行号和具体问题，适合直接贴进 PR、agent final report 或 Hermes notebook；行号会避开 fenced code / inline code 示例中的伪链接，降低“知道有问题但还要手动搜索”的接手成本。

如果目标路径拼错或目录里没有 markdown，命令会以非 0 状态退出：

```text
markdown proof failed: 1 target(s) not found
- documents/trending/ai/missing.md: target not found
```

维护 checker 本身时，先跑回归测试：

```bash
python3 scripts/test-check-markdown-proof.py
```

跨目录链接本身也应该进入 checker 覆盖范围：如果本页链接到脚本源码或回归测试，命令必须能从 `documents/trending/ai/` 解析到 `scripts/` 下的真实文件；链接路径一旦写错，应先修链接或补最小回归样例，而不是直接跳到 VuePress build。当前回归测试已覆盖“跨目录链接目标存在时通过、目标重命名后失败”的最小场景，也覆盖目录链接省略 `README.md` 后缀并携带 markdown title 时仍能解析、目标 README 被移动后应失败的场景；失败输出还会带行号，便于在长文或 agent 日志中快速定位。

## 题解引用为什么可能为空

例如 `<!-- @include: @leetcode/problems/0x0000.md#0088 -->` 依赖文件和片段两者。文件不存在会报 `broken include`。文件存在但编号错误会报 `broken include region`，并标出引用方的行号、源文件和请求编号。

检查范围限定在 `documents/leetcode/problems/` 直属 Markdown 文件。每个片段以独占一行的 `// #region 0088` 开始，以 `// #endregion 0088` 结束。编号按文本匹配，保留前导零。一个文件内的片段不嵌套、不重名。直接检查题库文件时，尚未被引用的错配也会报 `invalid region`。

只检查题库文件不会反向查找引用它的页面。删除或改名后请运行 `python3 scripts/check-markdown-proof.py documents`。普通标题链接、行范围选出的内容、代码正确性和折叠效果仍需另行核对。可跟着[失败输出练习](failure-output-driven-ai-coding-drill.md)试一次。

## 何时还需要 VuePress build

按变更风险选择检查，不按任务耗时决定是否构建。下面列出追加条件：

| 改动类型 | 最小 proof | 追加验证 |
| --- | --- | --- |
| 只改 AI 目录内一两篇文档 | `python3 scripts/check-markdown-proof.py documents/trending/ai/changed.md` | 人工检查渲染预期 |
| 已经有明确 git 基线，只想检查本轮文档改动 | `python3 scripts/check-markdown-proof.py --changed-from HEAD --list-files` | 确认输出列出的 tracked 与 untracked markdown 就是本轮要交付的文件；若存在已确认不接管的脏 markdown，可追加 `--exclude AGENTS.md` 这类显式排除 |
| 根目录指南 / GitHub Markdown 模板 | checker 覆盖本轮文件 + 人工检查规则一致性 | 不要求文章 frontmatter，也不因纯文案改动运行 build |
| 改 checker 规则或 CLI 行为 | 对应回归 fixture + `python3 scripts/test-check-markdown-proof.py` | `python3 scripts/check-markdown-proof.py documents`；仅影响渲染时追加 build |
| 新增目录入口、sidebar、主题配置 | checker 覆盖改动文档 | `cd web/vuepress && npx -y pnpm@8.15.9 run docs:build` |
| 改代码块、组件、VuePress 插件 | checker 只做路径兜底 | docs build + 页面预览 |
| 公开案例或客户样本 | checker 只查绝对路径 | 另走 evidence boundary 和脱敏检查 |

## 本周实验卡片

```text
Experiment: markdown proof checker for AI docs
Audience: 自己、后续 agent、需要审查 AI 文档改动的维护者
Problem evidence: 近期多轮 AI 文档实验都依赖人工检查和 VuePress build，缺少一个快速 proof 命令
Smallest deliverable: scripts/check-markdown-proof.py + 本页说明 + README 入口
Verification: checker 在 documents/trending/ai/ 通过；对单篇文件也可运行；diff check 通过
Distribution: 接入 README catalog 和每周收入实验规划器的自动化工具候选
Stop condition: 如果 checker 只能重复 VuePress build 已覆盖的内容且没有更快反馈，就停止扩展
Next evidence needed: 下一次 AI 文档改动前先跑该命令，记录它是否提前发现问题
Decision: Continue / Narrow / Stop / Switch
```

## 和每周收入实验的关系

这不是一个可以直接收费的产品，而是“自动化工具”候选的一块 proof artifact：

- 它解决自己真实重复场景：AI 写文档后需要快速证明改动没有基础破损；
- 它能本地运行，不依赖外部账号或客户材料；
- 它留下可复用命令，未来可以扩成更通用的 docs QA 模板包；
- 如果连续几次没有复用价值，就按 [AI 程序员每周收入实验规划器](ai-programmer-weekly-experiment-planner.md) 的停止条件切换，不继续堆检查规则；
- 每次实际复用时，写入 [AI 文档 Proof Checker 采纳记录](ai-doc-change-proof-adoption-log.md)，用通过/失败样例决定继续维护、缩小范围还是停止扩展。
