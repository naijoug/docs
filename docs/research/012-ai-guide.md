# 012 · 鱼皮 AI 指南

[返回排名与横向对比](README.md) · AI 导航与教程 · [liyupi/ai-guide](https://github.com/liyupi/ai-guide) · **22,834 Stars**（2026-12-12） · [查找本项目原文](official-docs.html#012)

适合想用 AI 做出第一个作品，或想把已有开发流程改成 AI 辅助流程的人。它把工具选择和项目学习放在同一处，降低了起步时的选择成本。

## 读者如何使用

1. README 将零基础与有编程经验的读者分开。前者先完成小作品，后者可以快速过基础内容，再尝试重构旧项目。
2. 读者可在基础、编程工具、项目实战、经验技巧等部分之间切换，也可以从 AI 知识库导航直接进入工具测评。部分完整教程在关联站点上阅读。
3. 贡献指南把修正失效链接、过时版本或价格也列为任务。工具文章需要长期维护，教程与实测信息的更新频率不同。

依据为[仓库首页](https://github.com/liyupi/ai-guide/blob/d0b1caf7165d5fd1117117c8b46319909bc5f1af/README.md)和[内容贡献说明](https://github.com/liyupi/ai-guide/blob/d0b1caf7165d5fd1117117c8b46319909bc5f1af/CONTRIBUTING.md)。链接固定在默认分支 2026-11-25 的提交。

## 三种起点最终如何落到一个项目

| 读者带来的问题 | 官方面向读者的入口 | 读完应能做的选择 |
| --- | --- | --- |
| 还不知道可以做什么 | [在线导航](https://ai.codefather.cn/)提供全站搜索、热门搜索、资讯与课程入口 | 从工具名称改为描述自己要解决的任务 |
| 想从零做一个应用 | [学习路线](https://github.com/liyupi/ai-guide/blob/d0b1caf7165d5fd1117117c8b46319909bc5f1af/Vibe%20Coding%20%E9%9B%B6%E5%9F%BA%E7%A1%80%E6%95%99%E7%A8%8B/02%20AI%20%E7%BC%96%E7%A8%8B%E5%AD%A6%E4%B9%A0%E8%B7%AF%E7%BA%BF.md)串起入门、工具、技能、项目和进阶，[项目目录](https://github.com/liyupi/ai-guide/tree/d0b1caf7165d5fd1117117c8b46319909bc5f1af/Vibe%20Coding%20%E9%9B%B6%E5%9F%BA%E7%A1%80%E6%95%99%E7%A8%8B/20%20%E9%A1%B9%E7%9B%AE%E5%AE%9E%E6%88%98)区分个人工具、AI 应用、全栈、小程序与部署 | 选一个能独立验收的最小版本 |
| 已经会开发 | 从[项目流程](https://github.com/liyupi/ai-guide/blob/d0b1caf7165d5fd1117117c8b46319909bc5f1af/Vibe%20Coding%20%E9%9B%B6%E5%9F%BA%E7%A1%80%E6%95%99%E7%A8%8B/20%20%E9%A1%B9%E7%9B%AE%E5%AE%9E%E6%88%98/01%20Vibe%20Coding%20%E9%A1%B9%E7%9B%AE%E5%BC%80%E5%8F%91%E6%B5%81%E7%A8%8B.md)看记账案例 | 按需求调研、PRD、技术设计、代理指令、实现迭代逐步复核，定位第一次偏离需求的步骤 |

例如“记一笔支出”可以先约定金额和日期，再说明保存位置，把重新打开仍能看到该条记录写入验收项。这是对教程流程的应用示例。[学习资源清单](https://github.com/liyupi/ai-guide/blob/d0b1caf7165d5fd1117117c8b46319909bc5f1af/AI%20%E7%BC%96%E7%A8%8B%E5%AD%A6%E4%B9%A0%E8%B5%84%E6%BA%90.md)另列免费和付费入口，关联产品所提供的能力要单独确认。

## 内容如何同时服务静态文档和在线导航

- **文档站**　[项目脚本](https://github.com/liyupi/ai-guide/blob/d0b1caf7165d5fd1117117c8b46319909bc5f1af/package.json)分别提供生成侧栏、生成目录和 VuePress 构建命令。[侧栏配置](https://github.com/liyupi/ai-guide/blob/d0b1caf7165d5fd1117117c8b46319909bc5f1af/.vuepress/sidebar.ts)按路径复用 AI 目录，其他路径可按标题生成侧栏。[部署流程](https://github.com/liyupi/ai-guide/blob/d0b1caf7165d5fd1117117c8b46319909bc5f1af/.github/workflows/deploy.yml)构建后上传到腾讯云 COS。生成命令可以独立调用，未把每次发布必定重建目录作为前提。
- **内容同步**　[另一条工作流](https://github.com/liyupi/ai-guide/blob/d0b1caf7165d5fd1117117c8b46319909bc5f1af/.github/workflows/sync-vibe-coding-course.yml)比较提交前后的文件，用 `--no-renames` 分出新增、修改、删除三组路径，把仓库名和列表发给后台。文件改名在这里表现为旧路径删除、新路径新增。脚本发送的是变更清单，接收端怎样取正文、重建搜索和处理重复通知仍待验证。

这两条路径给维护者留下一个具体问题。教程改名时，静态站的新 URL 可以已生效，而导航依旧可能指向旧地址。验收要同时从课程目录、工具搜索和历史链接进入同一章节。

## 与本站及同类项目的异同

本站[AI 资源区](../../documents/awesome/ai/README.md)按工具和概念找资料，[审查入口](../../documents/trending/ai/06-agentic-coding/ai-generated-pr-review-entry.md)关心改动与证据。两者已有明确分工，适合让读者从选工具继续走到验证第一次改动。

**对照 [老金的 AI 编程与办公教程](015-ai-coding-guide-zh.md)**　鱼皮的入口先按经验和项目选择内容，老金让读者拿同一份材料比较操作结果。前者帮助选择，后者帮助判断作品是否可信。

## 可以在本站试什么

[Coding 清单](../../documents/awesome/ai/coding.md)已有修断链和复核差异两个起点。给其中一个工具补上适用版本与失效日期，再让两种读者提交同一格式的结果，比较缺失的是需求、改动还是验证。

**验收方式**　从工具条目能进入一次练习，再找到审查样例。替换工具时只需维护选型说明，验证练习还能复用。
