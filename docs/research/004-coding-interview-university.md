# 004 · Coding Interview University

[返回排名与横向对比](README.md) · 自学计划 · [jwasham/coding-interview-university](https://github.com/jwasham/coding-interview-university) · **365,660 Stars**（2026-12-12） · [查找本项目原文](official-docs.html#004)

适合有基础编程经验、想系统补计算机基础的人。它解决长目录里最难做的两个决定，即今天学哪一项、学到哪里可以停。

## 读者如何使用

1. 先说明需要的基础和投入，再选一种语言。学习计划把数据结构、算法和面试训练放在一份有顺序的清单里。
2. 使用说明教读者在自己的副本或分支中勾选 Markdown 任务。个人进度和上游内容分开维护，不必依赖站点账号。
3. 主线后另列选学主题，方便有明确时间限制的人控制范围。打勾记录的是自报进度，无法单独证明掌握程度。

依据为[仓库首页](https://github.com/jwasham/coding-interview-university/blob/2399df2f688ba9fafe11c399cc067d7270921bb1/README.md)和[中文学习清单](https://github.com/jwasham/coding-interview-university/blob/2399df2f688ba9fafe11c399cc067d7270921bb1/translations/README-cn.md)。链接固定在默认分支 2026-11-07 的提交。

## 如何在长清单里决定今天何时停

主清单先把编程语言、书和学习方法放在前面，再进入数据结构、算法、求职与选学。以复习数组为例，先从[语言资源页](https://github.com/jwasham/coding-interview-university/blob/2399df2f688ba9fafe11c399cc067d7270921bb1/programming-language-resources.md)找所用语言的材料，自己实现操作，再回主表检查是否能解释复杂度。临时忘了语法可以直接查[速查表目录](https://github.com/jwasham/coding-interview-university/tree/2399df2f688ba9fafe11c399cc067d7270921bb1/extras/cheat%20sheets)，无需重走课程。

| 决定 | 记录留在哪里 | 回来时如何继续 |
| --- | --- | --- |
| 不熟悉 Git，希望今天开始 | 自己保存的任务清单副本 | 查找未勾选项，附上上次卡住的输入 |
| 愿意维护自己的分支 | README 的复选框改动和提交历史 | 看上一次差异，合并上游时检查被移动的任务 |
| 准备时间缩短 | 把选学留到求职主线之后 | 已完成与本轮跳过分开记录，避免把删掉的题算作掌握 |

后两列中的复盘办法是使用建议。仓库提供了操作说明和 Markdown 任务，找不到需要在线账户才能保存的进度服务。

## 个人进度和公共维护怎样分开

个人修改只影响副本。公共主线的另一个问题是外链失效。[链接工作流](https://github.com/jwasham/coding-interview-university/blob/2399df2f688ba9fafe11c399cc067d7270921bb1/.github/workflows/links_checker.yml)支持手动或每月触发，用 lychee 检查根 README。遇到问题时创建或更新带标签的报告 Issue，恢复后关闭旧报告。它没有把[翻译目录](https://github.com/jwasham/coding-interview-university/tree/2399df2f688ba9fafe11c399cc067d7270921bb1/translations)和独立资源页纳入相同的检查命令。

产品上最容易漏掉的是清单升级。若“实现数组”拆成“扩容”和“删除”，旧的一次勾选只能证明做过旧任务。建议保留旧记录，提示两项待确认，避免按行号把进度移到另一题。

## 与本站及同类项目的异同

本站[数据结构与算法](../../documents/programmer/core/README.md)已按学科分组，也有[双指针题组](../../documents/leetcode/solutions/two-pointer.md)。题组能复用原题，读者仍需要自己划定一轮复习的终点。

**对照 [Tech Interview Handbook](007-tech-interview-handbook.md)**　这里的进度由读者长期持有，Tech Interview Handbook 会根据距面试的时间安排训练。两者可以共享题目，但对完成一轮的定义不同。

## 可以在本站试什么

沿用双指针题组现有的 26、80 两题和无序输入变体，提供一份可复制的个人记录。把“已读”换成“能在不看答案时写出边界条件并解释指针移动”。

**验收方式**　读者能在个人笔记里留下完成项和一处错误，不需要改动公共题库，也不必刷完同类全部题目。
