# 008 · Hello 算法

[返回排名与横向对比](README.md) · 算法教材 · [krahets/hello-algo](https://github.com/krahets/hello-algo) · **133,239 Stars**（2026-12-12）

适合能读懂语法、却看不出循环为什么能结束的初学者。图解的价值在于让读者对下一步作出预测。

## 读者如何使用

1. 二分查找章节先给升序、无重复元素等前提，再用示例数组标出左右边界和中点，说明每轮排除了哪些候选。
2. 同一问题并排讨论双闭区间和左闭右开区间。初始化、循环条件和边界移动随定义一起变化，方便定位差一位的错误。
3. 全书提供动画图解和多语言代码运行入口。先手推一遍，再换熟悉的语言核对实现，最后回到章节讨论适用条件。

依据为[仓库首页](https://github.com/krahets/hello-algo/blob/e6bd76fb753374929829a9cfb1d330d4c85ad82e/README.md)和[二分查找章节](https://github.com/krahets/hello-algo/blob/e6bd76fb753374929829a9cfb1d330d4c85ad82e/docs/chapter_searching/binary_search.md)。链接固定在默认分支 2026-11-26 的提交。

## 与本站及同类项目的异同

本站[搜索算法](../../documents/programmer/core/algorithm/0x02.search.md)已简述原理并引入[第 704 题](../../documents/leetcode/problems/0x0700.md)。题解代码可以复用，最值得补的是两轮搜索之间发生了什么。

**对照 [LeetCode 全解](011-leetcode.md)**　Hello 算法从原理走向实现，LeetCode 全解从题号走向可提交的解法。把概念解释放在算法页、可复用实现保留在题库，可以兼顾两个方向。

## 可以在本站试什么

用数组 [1, 3, 5, 7] 查找 4，做一张轮次表，写明区间、中点值和排除理由。让读者在看代码前预测最后一次区间变化。

**验收方式**　读者能解释为什么返回未找到，并能在换用左闭右开表示时同步调整初始右边界和停止条件。
