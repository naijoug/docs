# 005 · CS-Notes

[返回排名与横向对比](README.md) · 综合知识库 · [CyC2018/CS-Notes](https://github.com/CyC2018/CS-Notes) · **186,699 Stars**（2026-12-12） · [查找本项目原文](official-docs.html#005)

在这组样本中，它与本站的基础知识、面试和算法内容重合度很高。最值得移植的是同一份笔记既能直接查，也能被不同路线引用。

## 读者如何使用

1. 首页将零基础、Java 后端、大模型应用开发和面试冲刺列在学科索引之前。知道目的的读者可以绕过完整目录。
2. 零基础路线从一次外卖下单讲起，逐步引出数据表示、计算机和网络等概念。其他路线可以针对岗位选择不同的深度。
3. 路线以天为单位组合阅读、问题和动手练习，部分路线再加算法题。目录仍保留独立访问方式，方便复习时跳读。

依据为[仓库首页](https://github.com/CyC2018/CS-Notes/blob/fee5d2f7394c75bd5fb61b110c05a12a1b64c30c/README.md)和[零基础学习路线](https://github.com/CyC2018/CS-Notes/blob/fee5d2f7394c75bd5fb61b110c05a12a1b64c30c/notes/%E5%AD%A6%E4%B9%A0%E8%B7%AF%E7%BA%BF%20-%20%E9%9B%B6%E5%9F%BA%E7%A1%80.md)。链接固定在默认分支 2026-11-27 的提交。

## 同一篇笔记怎样服务三种读者

- **第一次学**　零基础路线先给生活场景和当天阅读范围。切到 [Java 后端路线](https://github.com/CyC2018/CS-Notes/blob/fee5d2f7394c75bd5fb61b110c05a12a1b64c30c/notes/%E5%AD%A6%E4%B9%A0%E8%B7%AF%E7%BA%BF%20-%20Java%20%E5%90%8E%E7%AB%AF.md)，每天的粒度变为一个具体问题，例如 String 与数据类型。
- **临近面试**　[冲刺路线](https://github.com/CyC2018/CS-Notes/blob/fee5d2f7394c75bd5fb61b110c05a12a1b64c30c/notes/%E5%AD%A6%E4%B9%A0%E8%B7%AF%E7%BA%BF%20-%20%E9%9D%A2%E8%AF%95%E5%86%B2%E5%88%BA.md)让人先口述三题，展开要点后只回读漏掉的小节，再做两道限时算法。非 Java 岗位可以跳过部分天数，换成客户端或前端相关章节。
- **上次读到一半**　文章页可调整字号、行距、复制标题链接、继续阅读。学习数据可用时，首页还会展示已完成天数与到期题数。读到哪一节和哪道题该复习分别记录。

## 笔记站与学习站怎样连接

[站点说明](https://github.com/CyC2018/CS-Notes/blob/fee5d2f7394c75bd5fb61b110c05a12a1b64c30c/website/README.md)和[构建器](https://github.com/CyC2018/CS-Notes/blob/fee5d2f7394c75bd5fb61b110c05a12a1b64c30c/website/builder/build.py)给出了连接点。文章、图片和章节顺序在构建时整理成静态页面和索引。生成的 `search-paths.js` 还可携带两级关系，一篇笔记关联哪些题，以及某个锚点下具体有哪些题。

| 环节 | 公开代码做了什么 | 对产品的影响 |
| --- | --- | --- |
| 找内容 | [浏览器搜索](https://github.com/CyC2018/CS-Notes/blob/fee5d2f7394c75bd5fb61b110c05a12a1b64c30c/website/templates/search.js)在输入框获得焦点时可预取索引，处理混合词、驼峰词并对结果排序 | 已经知道术语的人可以跳过路线 |
| 续读和复习 | [页面脚本](https://github.com/CyC2018/CS-Notes/blob/fee5d2f7394c75bd5fb61b110c05a12a1b64c30c/website/templates/site.js)从 localStorage 读取阅读位置及 `cs-learn-v1`，按本地日期统计到期卡片，还能按节放置题目 | 清除浏览器数据后不能指望自动恢复，换设备也不能假定进度互通 |
| 缺少学习模块 | [构建工作流](https://github.com/CyC2018/CS-Notes/blob/fee5d2f7394c75bd5fb61b110c05a12a1b64c30c/.github/workflows/website.yml)有权限时另取私有学习仓库，无权限时只构建笔记 | 定级和间隔复习的算法无法从公开入口推断，普通文章仍可单独交付 |

本站若只验证“读完能不能练”，先给一个小节挂一道题。只有需要跨天找回读者上次的选择时，才需要设计个人记录。

## 与本站及同类项目的异同

本站[网络知识](../../documents/programmer/network/README.md)和[网络面试题](../../documents/interview/core/0x05.network.md)可承担阅读与自测。[AI 目录](../../documents/trending/ai/README.md)已有按审查任务组织的路径，适合把这种组织方式延伸到基础区。

**对照 [JavaGuide](006-javaguide.md)**　两者都有后端与面试内容。CS-Notes 先按起点和方向分流，JavaGuide 在同一岗位内按准备时间分流。个人知识库可先解决前一个问题。

## 可以在本站试什么

[现有十分钟练习](../../documents/interview/README.md)已要求画出请求过程。可在读者画完后分流，遗漏 DNS 的人回到域名解析材料，遗漏连接过程的人回到 TCP。再打开同一题时，先显示上次遗漏的环节。

**验收方式**　从总目录出发，读者能找到阅读材料和自测题，补完遗漏环节后能解释这次失败发生在哪一层。清掉阅读记录后仍能从头练习。
