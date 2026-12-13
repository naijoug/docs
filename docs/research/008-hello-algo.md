# 008 · Hello 算法

[返回排名与横向对比](README.md) · 算法教材 · [krahets/hello-algo](https://github.com/krahets/hello-algo) · **133,239 Stars**（2026-12-12） · [查找本项目原文](official-docs.html#008)

适合能读懂语法、却看不出循环为什么能结束的初学者。图解的价值在于让读者对下一步作出预测。

## 读者如何使用

1. 二分查找章节先给升序、无重复元素等前提，再用示例数组标出左右边界和中点，说明每轮排除了哪些候选。
2. 同一问题并排讨论双闭区间和左闭右开区间。初始化、循环条件和边界移动随定义一起变化，方便定位差一位的错误。
3. 全书提供动画图解和多语言代码运行入口。先手推一遍，再换熟悉的语言核对实现，最后回到章节讨论适用条件。

依据为[仓库首页](https://github.com/krahets/hello-algo/blob/e6bd76fb753374929829a9cfb1d330d4c85ad82e/README.md)和[二分查找章节](https://github.com/krahets/hello-algo/blob/e6bd76fb753374929829a9cfb1d330d4c85ad82e/docs/chapter_searching/binary_search.md)。链接固定在默认分支 2026-11-26 的提交。

## 一次未命中如何引出三节课

[在线章节](https://www.hello-algo.com/chapter_searching/binary_search/)给出有序数组和逐步示意。下一节的[插入点](https://github.com/krahets/hello-algo/blob/e6bd76fb753374929829a9cfb1d330d4c85ad82e/docs/chapter_searching/binary_search_insertion.md)让同一次失败查找产生有用位置，[边界查找](https://github.com/krahets/hello-algo/blob/e6bd76fb753374929829a9cfb1d330d4c85ad82e/docs/chapter_searching/binary_search_edge.md)再引入重复值。只换问题定义，就能检查读者是否真的理解区间。

在 `[1, 3, 5, 7]` 中找 4。下表按仓库两种 Python 实现手推，区间中写的是下标。

| 表示法 | 第一次比较 | 第二次比较 | 停止时 |
| --- | --- | --- | --- |
| 双闭 | [0, 3] 取 3，左端变 2 | [2, 3] 取 5，右端变 1 | [2, 1] 为空 |
| 左闭右开 | [0, 4) 取 5，右端变 2 | [0, 2) 取 3，左端变 2 | [2, 2) 为空 |

两个函数都返回 -1。要做插入题，停止时的左端 2 才是要保留的答案。若有重复元素，命中立即返回也不能保证得到最左位置。

## 图、代码与测试怎样配合

[站点配置](https://github.com/krahets/hello-algo/blob/e6bd76fb753374929829a9cfb1d330d4c85ad82e/mkdocs.yml)使用 MkDocs Material，组织语言入口、章节和标签页。原章把七张 SVG 按步骤排好，另用文件名和函数名标明实现。[Python 文件](https://github.com/krahets/hello-algo/blob/e6bd76fb753374929829a9cfb1d330d4c85ad82e/codes/python/chapter_searching/binary_search.py)中两个独立函数分别采用 `j = m - 1` 和 `j = m`。这些证据能把图和函数对应起来，不能据此断定页面每一帧都实时执行了该语言代码。

[Python 工作流](https://github.com/krahets/hello-algo/blob/e6bd76fb753374929829a9cfb1d330d4c85ad82e/.github/workflows/python.yml)按操作系统和代码目录组合运行，[测试入口](https://github.com/krahets/hello-algo/blob/e6bd76fb753374929829a9cfb1d330d4c85ad82e/codes/python/test_all.py)逐个启动章节脚本并收集非零退出。**本轮另做了结果核对**，枚举 0 至 4 的所有升序无重复子集，含空数组，共 32 个。每组遍历目标 -1 至 5，两个函数各 224 次都与线性查找结果一致。未测其他语言、动画同步和在线执行环境。

## 与本站及同类项目的异同

本站[搜索算法](../../documents/programmer/core/algorithm/0x02.search.md)已引入[第 704 题](../../documents/leetcode/problems/0x0700.md)和[可切换区间的演示](../../web/vuepress/.vuepress/components/BinarySearchDemo.vue)。本站按目标值生成轨迹，切换时重置步数。

**对照 [LeetCode 全解](011-leetcode.md)**　Hello 算法从原理走向实现，LeetCode 全解从题号走向可提交的解法。把概念解释放在算法页、可复用实现保留在题库，可以兼顾两个方向。

## 可以在本站试什么

在演示下一步之前让读者预测区间，结束后追问「若要找第一个 3，输入改为带两个 3 时还能直接返回吗」。保留上面的手推表作为无交互时的对照。

**验收方式**　读者能解释为什么返回未找到，并能在换用左闭右开表示时同步调整初始右边界和停止条件。
