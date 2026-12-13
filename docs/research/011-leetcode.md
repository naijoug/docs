# 011 · LeetCode 全解

[返回排名与横向对比](README.md) · 多语言题库 · [doocs/leetcode](https://github.com/doocs/leetcode) · **36,812 Stars**（2026-12-12） · [查找本项目原文](official-docs.html#011)

适合带着题号查解法，也适合集中练一个算法模式。与本站最值得对照的是，同一题被多个目录引用时，读者如何确认找到了正确内容。

## 读者如何使用

1. 首页同时提供 LeetCode、竞赛和书籍题集，并将二分、前缀和、双指针等方法作为另一组入口。一道题可以同时出现在多个主题下。
2. 第 1 题将难度、数组和哈希表标签放在题目旁。解法从枚举代价引出补数查找，读者可以看到为什么要更换数据结构。
3. 样例用两个相同的数解释“先查再插”，之后可以对照不同语言的写法。读者能用一个反例验证步骤次序，减少只记模板的风险。

依据为[仓库首页](https://github.com/doocs/leetcode/blob/67b0cf93b03a6321ae9b33ee780692086c33d90c/README.md)和[第 1 题「两数之和」](https://github.com/doocs/leetcode/blob/67b0cf93b03a6321ae9b33ee780692086c33d90c/solution/0000-0099/0001.Two%20Sum/README.md)。链接固定在默认分支 2026-12-10 的提交。

## 跟踪第 1 题从仓库到读者的全过程

1. **选题**　主线按百题区间放置目录，另有剑指 Offer、面试金典等独立题集。定位键需要同时带题集和编号。[在线第 1 题](https://leetcode.doocs.org/lc/1/)展示题意、标签、思考和语言实现。
2. **验证解法**　[Python 文件](https://github.com/doocs/leetcode/blob/67b0cf93b03a6321ae9b33ee780692086c33d90c/solution/0000-0099/0001.Two%20Sum/Solution.py)在字典中寻找补数，找不到时才记入本轮下标。本轮对该文件执行 `twoSum([3, 3], 6)` 得到 `[0, 1]`。这只验证一个反例，不能替其他语言或整套题背书。
3. **回到原文修改**　题目 README 中的题意、思考、解答和语言代码有标记边界。单独的语言文件与正文中的代码块是两个可比对的对象，不能只看名称就认定内容始终同步。

## 两个分支如何拼出双语站点

[部署脚本](https://github.com/doocs/leetcode/blob/67b0cf93b03a6321ae9b33ee780692086c33d90c/.github/workflows/deploy.yml)分别取主分支和 docs 分支，叠加站点引擎，再按中英文两套配置运行 MkDocs。本次另固定 docs 分支 `0a65c05`，实际部署时取到的版本可能不同。

| 环节 | 实现及结果 |
| --- | --- |
| 生成题目地址 | [build_site.py](https://github.com/doocs/leetcode/blob/0a65c057abe4d97c6fd4ece54941227154862684/build_site.py)的 `collect_items` 解析标题和题号，将主线映射到 `lc`，区分 README 与 README_EN，生成语言目录、数字排序导航和编辑来源映射。第 1 题对应 `lc/1.md` |
| 展示推理 | [渲染钩子](https://github.com/doocs/leetcode/blob/0a65c057abe4d97c6fd4ece54941227154862684/hooks/thinking_block.py)把起止标记之间的引用转换为提示块。[检查器](https://github.com/doocs/leetcode/blob/67b0cf93b03a6321ae9b33ee780692086c33d90c/scripts/check_thinking.py)只检查已匹配块的有效正文和数量上限 |
| 交付搜索 | [Worker](https://github.com/doocs/leetcode/blob/67b0cf93b03a6321ae9b33ee780692086c33d90c/worker.js)单独处理搜索索引，按客户端的 gzip 支持返回相应表示，并区分缓存标识。其他静态请求交给资源绑定 |

**覆盖核对**　固定提交下按 `solution/区间/单题/README{,_EN}.md` 取样本，4,137 个目录均有两份文件。逐个调用上游 `check_file`，8,274 份均未报错，其中 8,220 份含思考起始标记。缺标记的 54 份不会仅因此失败。若产品目标是“每道题先解释为什么”，要另做覆盖统计，并人工判断解释质量。

## 与本站及同类项目的异同

本站[第 1 题](../../documents/leetcode/problems/0x0000.md)也有多种思路。[双指针专题](../../documents/leetcode/solutions/two-pointer.md)通过编号嵌入题库片段，外部样本把单题目录作为链接目标。本站可直接在专题页阅读，代价是文件路径和片段编号都必须正确。

**对照 [Hello 算法](008-hello-algo.md)**　Hello 算法用同一原理解释不同写法，这里用同一题目比较解法。本站已有两层内容，切换视角比复制两份题解更经济。

## 可以在本站试什么

本站[检查器](../../scripts/check-markdown-proof.py)已核对题库片段配对。下一步用第 26 题试做题集、题号、方法和易错点索引，沿用原文嵌入，并加一个“配对合法但引用了第 80 题”的反例。

**验收方式**　从题号和双指针专题均能读到同一份解法。把编号换成另一道存在的题时，能从索引预期与实际标题的差异识别错题。仅靠标记配对无法验证这个语义。
