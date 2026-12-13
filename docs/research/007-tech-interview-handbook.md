# 007 · Tech Interview Handbook

[返回排名与横向对比](README.md) · 面试训练 · [yangshun/tech-interview-handbook](https://github.com/yangshun/tech-interview-handbook) · **143,936 Stars**（2026-12-12） · [查找本项目原文](official-docs.html#007)

读者可能已经会写代码，却不知道在面试前有限的时间里先做哪些题。这个项目把题目选择、答题过程与求职准备放在同一入口。

## 读者如何使用

1. 首页按需要提供编程准备、算法速查、简历和行为面试等入口。进入编程计划后，先明确每周能投入多少时间。
2. 示例按三个月、每周约十一小时排课。第一周将数组、字符串、哈希表和递归标明优先级与预估时长。
3. 计划链接到对应练习，配套 Grind 75 可按时间、难度和主题调整题单。速查材料方便临场前回顾，完成题量仍需配合口述检查。

依据为[仓库首页](https://github.com/yangshun/tech-interview-handbook/blob/e1d28e8886c0b6ff3e50da991ce0e895134ddc59/README.md)和[编程面试学习计划](https://github.com/yangshun/tech-interview-handbook/blob/e1d28e8886c0b6ff3e50da991ce0e895134ddc59/apps/website/contents/coding-interview-study-plan.md)。链接固定在默认分支 2026-08-07 的提交。

## 从一周的时间预算走到一次模拟面试

[编程计划](https://github.com/yangshun/tech-interview-handbook/blob/e1d28e8886c0b6ff3e50da991ce0e895134ddc59/apps/website/contents/coding-interview-study-plan.md)把前四周留给分专题复习和练习，后八周深入做题。做过的题可以重做或跳过。作者还为自我介绍、反问和模拟面试留出时间，题量只是日程的一部分。

| 用户的问题 | 功能入口 | 怎样使用结果 |
| --- | --- | --- |
| 这周做什么 | 固定周表和 [Grind 75](https://www.techinterviewhandbook.org/grind75/) | 先按时间取舍，再按题型补弱项，记录做过的题 |
| 模拟时漏了什么 | [考生速查](https://github.com/yangshun/tech-interview-handbook/blob/e1d28e8886c0b6ff3e50da991ce0e895134ddc59/apps/website/contents/coding-interview-cheatsheet.md)与[面试官速查](https://github.com/yangshun/tech-interview-handbook/blob/e1d28e8886c0b6ff3e50da991ce0e895134ddc59/apps/website/contents/interviewer-cheatsheet.md) | 两人分别记录提问、思路和验证过程，再对照漏项 |
| 项目故事怎样改 | [行为评价维度](https://github.com/yangshun/tech-interview-handbook/blob/e1d28e8886c0b6ff3e50da991ce0e895134ddc59/apps/website/contents/behavioral-interview-rubrics.md)、简历与[谈判材料](https://github.com/yangshun/tech-interview-handbook/blob/e1d28e8886c0b6ff3e50da991ce0e895134ddc59/apps/website/contents/negotiation.md) | 从冲突处理、主动性等角度补具体行动，按求职阶段换材料 |

## 三个入口背后的实现并不相同

- **读手册**　[Docusaurus 配置](https://github.com/yangshun/tech-interview-handbook/blob/e1d28e8886c0b6ff3e50da991ce0e895134ddc59/apps/website/docusaurus.config.js)把 contents 挂到根路径，[侧栏](https://github.com/yangshun/tech-interview-handbook/blob/e1d28e8886c0b6ff3e50da991ce0e895134ddc59/apps/website/sidebars.js)编排阅读顺序。固定周表可以和普通文章一起维护。
- **调题单**　[Grind 75 转发函数](https://github.com/yangshun/tech-interview-handbook/blob/e1d28e8886c0b6ff3e50da991ce0e895134ddc59/apps/website/functions/grind75/%5B%5Bcatchall%5D%5D.js)保留请求路径和查询串，把请求交给另一个托管站。这里能确认转发边界，题单生成逻辑要结合作者说明理解。
- **管理个人题集**　独立 portal 的[列表路由](https://github.com/yangshun/tech-interview-handbook/blob/e1d28e8886c0b6ff3e50da991ce0e895134ddc59/apps/portal/src/server/router/questions/questions-list-router.ts)通过 tRPC 会话识别用户，用 Prisma 查询题集归属，添加时写入列表与问题的关联。[聚合函数](https://github.com/yangshun/tech-interview-handbook/blob/e1d28e8886c0b6ff3e50da991ce0e895134ddc59/apps/portal/src/utils/questions/server/aggregate-encounters.ts)另行整理公司、岗位、地点、日期和投票。这说明仓库含有社区问答实现，不能把它直接当成 Grind 75 的数据层，也未确认该模块线上开放情况。

### 为什么分享题单时不必分享答题记录

[工具介绍](https://www.techinterviewhandbook.org/grind75/about)和[作者答疑](https://www.techinterviewhandbook.org/grind75/faq)把选题拆成几步。先从既有题库和常见题型汇集候选，按模式标注并在组内安排先后，再根据时间、难度和主题缩小范围。排序决定先看哪一道，分组决定按周、主题还是难度查看。把同一批题从周视图切成主题视图，便于检查是否遗漏整类练习。

[2022 年 5 月的更新说明](https://www.techinterviewhandbook.org/grind75/changelog)记录了一个值得复用的决定。把筛选偏好写进 URL，个人完成记录放在浏览器 localStorage。两人可以打开相同计划，各自在自己的设备勾选。该记录能说明当时的设计，本轮未登录或实测现行版本的持久化行为。

对本站而言，可以先用同一组题做 15 分钟自练和 45 分钟互评。只有记录归属与跨设备访问成为明确需求，才值得引入用户题集服务。

## 与本站及同类项目的异同

本站的[面试入口](../../documents/interview/README.md)和[题库入口](../../documents/leetcode/README.md)已能进入站内练习，具体的[双指针题组](../../documents/leetcode/solutions/two-pointer.md)已有题目顺序。要准备一次限时面试，还需要明确取舍标准和复盘动作。

**对照 [Coding Interview University](004-coding-interview-university.md)**　Coding Interview University 的清单适合从头补基础，这里先定可用时间，再删减练习。对已经工作的读者，时间预算比完整覆盖更有用。

## 可以在本站试什么

面试页已经把第 26 题拆成 5、25、10、5 分钟四段。加一份同伴记录表，分别写下输入限制、第一次卡住的位置、实际跑过的反例和口述遗漏。再用第 80 题验证上一轮建议是否有效。

**验收方式**　记录实际用时、一个漏掉的边界和下一道补练题。即使没写完，也能判断应补算法知识还是表达训练。
