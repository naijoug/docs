# 014 · fullstack-tutorial

[返回排名与横向对比](README.md) · 综合知识库 · [frank-lam/fullstack-tutorial](https://github.com/frank-lam/fullstack-tutorial) · **11,693 Stars**（2026-12-12） · [查找本项目原文](official-docs.html#014)

适合观察个人如何把跨语言、跨学科的学习材料整理成一个首页。默认分支最近一次提交在 2022 年，本次只借鉴组织方式，具体工具选择需要另行核实。

## 读者如何使用

1. 首页先放学习方法、技术栈选择和工具，再用后台开发技能图谱概括需要理解的范围。
2. 按算法、Java、Python、前端、数据库、系统、网络和分布式等分组。数据库区的链接旁列出索引、事务等子主题，便于点击前判断范围。
3. 前端区把已有笔记与折叠的 TODO 清单分开。读者能区分哪些内容已经可读，哪些仅表达作者的后续计划。

依据为[仓库首页](https://github.com/frank-lam/fullstack-tutorial/blob/566d7368741e805bc7e5f4f4e3abfb5f9eecc598/README.md)和[后台开发技能图谱](https://github.com/frank-lam/fullstack-tutorial/blob/566d7368741e805bc7e5f4f4e3abfb5f9eecc598/notes/SkillTree/backend-skill.md)。链接固定在默认分支 2022-09-03 的提交。

## 先辨认材料类型，再决定是否进入

| 入口 | 适合做什么 | 阅读前需要知道什么 |
| --- | --- | --- |
| 根目录和[技能图谱](https://github.com/frank-lam/fullstack-tutorial/blob/566d7368741e805bc7e5f4f4e3abfb5f9eecc598/notes/SkillTree/backend-skill.md) | 看后台开发的覆盖面，按学科缩小范围 | 大图提供全貌，图上有节点不代表已写成课 |
| [站点导读](https://github.com/frank-lam/fullstack-tutorial/blob/566d7368741e805bc7e5f4f4e3abfb5f9eecc598/notes/introduction.md)和[学科侧栏](https://github.com/frank-lam/fullstack-tutorial/blob/566d7368741e805bc7e5f4f4e3abfb5f9eecc598/notes/docsify/sidebar.md) | 直接跳到数据库、网络或 Java 的独立笔记 | 例如从数据库进入 [MySQL](https://github.com/frank-lam/fullstack-tutorial/blob/566d7368741e805bc7e5f4f4e3abfb5f9eecc598/notes/MySQL.md)，读者能直接定位主题 |
| [课程笔记](https://github.com/frank-lam/fullstack-tutorial/tree/566d7368741e805bc7e5f4f4e3abfb5f9eecc598/course)与[其他材料](https://github.com/frank-lam/fullstack-tutorial/tree/566d7368741e805bc7e5f4f4e3abfb5f9eecc598/others) | 按课程或补充材料查阅 | 这两个目录与网站发布目录分开，仓库可读范围可能更大 |
| 折叠的计划项 | 判断作者还有哪些部分待整理 | 内容完备度和个人学习进度应分两个维度表达 |

## 从文件目录到浏览器阅读

[页面入口](https://github.com/frank-lam/fullstack-tutorial/blob/566d7368741e805bc7e5f4f4e3abfb5f9eecc598/notes/index.html)指定 Docsify 主页、导航栏和侧栏，浏览器按路由取 Markdown，并加载搜索、图片缩放等插件。文章归档位置、导航链接和图片路径共同决定能否顺利阅读。检验一次改名时，至少要从首页、侧栏和旧地址各进一次。

[Travis 配置](https://github.com/frank-lam/fullstack-tutorial/blob/566d7368741e805bc7e5f4f4e3abfb5f9eecc598/.travis.yml)为 master 指定[部署脚本](https://github.com/frank-lam/fullstack-tutorial/blob/566d7368741e805bc7e5f4f4e3abfb5f9eecc598/assets/deploy/deploy.sh)。脚本把 notes 内容复制到发布目录，收拢子目录中的 assets 和 pics，放置 `.nojekyll`，再发布到 gh-pages。不同子目录下同名图片在扁平化时有覆盖风险，不能假定每个附件都有独立命名空间。这里描述 2022 年快照中的设计，未验证今天仍有构建服务运行。

## 与本站及同类项目的异同

本站[总目录](../../documents/guide.md)同样横跨多个学科，并独立维护资源和摘要。[周总结](../../documents/digest/weekly/README.md)和[月总结](../../documents/digest/monthly/README.md)已在[上一级](../../documents/digest/README.md)显示待整理。

**对照 [CS-Notes](005-cs-notes.md)**　两者都能按学科查笔记。fullstack-tutorial 强调范围和待办，CS-Notes 额外规定一天内怎样用这些材料。知识覆盖与学习进度应分开表达。

## 可以在本站试什么

给第一篇周总结设计发布验收。新增正文时同步更新分区和上级的最新一期，保留原文路径，未开始的月总结继续显示待整理。

**验收方式**　只看上级目录就能判断哪些栏目有正文，首期发布时只需替换对应栏目的状态和链接。
