# 003 · developer-roadmap（roadmap.sh）

[返回排名与横向对比](README.md) · 职业路线 · [nilbuild/developer-roadmap](https://github.com/nilbuild/developer-roadmap) · **373,722 Stars**（2026-12-12） · [查找本项目原文](official-docs.html#003)

适合刚选方向、还说不出具体知识点名称的人。它把“我想做后端”和“我要查一个数据库命令”安排在不同层级。

## 读者如何使用

1. 从方向选择页进入前端、后端或 AI 工程等路线。前端和后端分别提供入门版本，缩小第一次选择的范围。
2. 点击路线节点查看主题说明，再按资源类型继续阅读。仓库贡献指南规定了节点文字和外部资源的组织方式。
3. 读者可以转到练习项目、问题和最佳实践。路线能提示下一步，是否掌握仍要用作品或回答判断。

依据为[仓库首页](https://github.com/nilbuild/developer-roadmap/blob/7fe3c2333dece3f3cd2448f090187bf287ba0738/readme.md)和[节点内容贡献指南](https://github.com/nilbuild/developer-roadmap/blob/7fe3c2333dece3f3cd2448f090187bf287ba0738/contributing.md)。链接固定在默认分支 2026-12-10 的提交。

## 从找方向到交付一个项目

| 入口 | 用户实际能做什么 | 可观察的结果 |
| --- | --- | --- |
| [后端路线](https://roadmap.sh/backend) | 选学习节点、打开资源、进入进度跟踪或项目区 | 能指出下一步要补哪一个知识点 |
| [任务追踪器项目](https://roadmap.sh/projects/task-tracker) | 按要求实现命令行工具，提交解法，查看社区方案和反馈 | 有可以与需求逐条对照的作品 |
| [团队产品](https://roadmap.sh/teams) | 创建共享或个人成长计划、安排新人入职、比较成员进度和技能缺口 | 团队能据此安排下一轮任务。这里依据公开产品说明，未使用付费工作区 |

三个入口分别回答选什么、能否做出来、如何协作。把节点勾完与项目通过评审分成两个事件，才能表达“读过文件操作，但还无法让任务在重启后保留”。

## 一份节点内容如何往返于仓库和站点

在 98 个路线目录下，本轮识别出 11,408 个位于 content 且文件名含 `@` 的 Markdown 文件。同名主题可能分属不同路线，数量不等于去重后的技能数。以[域名节点](https://github.com/nilbuild/developer-roadmap/blob/7fe3c2333dece3f3cd2448f090187bf287ba0738/roadmaps/backend/content/what-is-domain-name@ZhSuu2VArnzPDp6dPQQSC.md)为例。目录名确定路线，文件名中 `@` 之后的 ID 关联图上的节点，正文和带类型的资料链接可以分别编辑。贡献指南给每个主题设了八条链接的上限。

1. [同步说明](https://github.com/nilbuild/developer-roadmap/blob/7fe3c2333dece3f3cd2448f090187bf287ba0738/scripts/readme.md)和[导出脚本](https://github.com/nilbuild/developer-roadmap/blob/7fe3c2333dece3f3cd2448f090187bf287ba0738/scripts/sync-content-to-repo.ts)展示从站点数据生成 Markdown 的方向，变更可以进入 PR 供人审查。
2. [导入工作流](https://github.com/nilbuild/developer-roadmap/blob/7fe3c2333dece3f3cd2448f090187bf287ba0738/.github/workflows/sync-repo-to-database.yml)由手动事件指定路线。[解析器](https://github.com/nilbuild/developer-roadmap/blob/7fe3c2333dece3f3cd2448f090187bf287ba0738/scripts/sync-repo-to-database.ts)核对节点，拆出说明和资源，按类型整理标题及 URL，把路线、节点 ID、说明和资源传给同步接口。未知资源类型回退为文章。不能由合并 PR 推算内容已上线。
3. [清理脚本](https://github.com/nilbuild/developer-roadmap/blob/7fe3c2333dece3f3cd2448f090187bf287ba0738/scripts/cleanup-orphaned-content.ts)区分同 ID 改名、旧 ID 残留和节点消失。只靠标题关联时，“更名”和“换了一节课”很容易混淆。

这套公开代码覆盖内容同步。图形编辑器内部、团队权限、学习记录表和推荐算法都不能从节点文件还原。本站可以先用固定 ID 表达前置关系，检查缺失节点和循环，再决定是否需要图形编辑器。

## 与本站及同类项目的异同

本站[总目录](../../documents/guide.md)按学科导航，[Flutter 入口](../../documents/frontend/client/flutter/README.md)和[热重载问答](../../documents/interview/flutter/0x03.hot-reload.md)分别面向学习和复习。熟悉分类的人能直接查，对新手来说两处材料的先后关系需要自己推断。

**对照 [CS-Notes](005-cs-notes.md)**　两者都能重组旧内容。roadmap.sh 允许沿技能节点分叉，CS-Notes 给出按天的默认顺序。一个适合挑缺口，一个适合照计划开始。

## 可以在本站试什么

先用一页 Markdown 试排 Flutter 入门路线，依次列出环境、Widget、小练习和热重载问答。已有经验者可从问答逆向补课。

**验收方式**　每一步都能说明前置知识和完成条件。入门与复习两种读者能选到不同起点，且最终回到同一份正文。
