---
title: 刷题训练
icon: terminal
index: true
---

每次先独立写出一个边界用例，再打开题目验证。可以从一道题开始，做完后回来记录结果。

<!-- more -->

<script setup>
import PracticeDeck from "../../web/vuepress/.vuepress/components/PracticeDeck.vue"
</script>

<PracticeDeck />

## 练习顺序

| 轮次 | 方法 | 换一个条件 |
| --- | --- | --- |
| 一 | 数组、字符串、哈希、双指针 | 加入重复值，比较第一次改变写入的位置 |
| 二 | 链表、树、栈、单调栈 | 把平衡树改成长链，检查额外空间 |
| 三 | 图、并查集 | 添加环和孤立点，追踪入队和标记时刻 |
| 四 | 动态规划、背包、贪心、回溯 | 只改一条规则，写出失效的转移或反例 |

## 同一题换一种做法

以第 239 题为例，逐个扫描窗口最直接，需要 O(nk) 时间。单调队列把已被新元素淘汰的位置提前删除，时间降为 O(n)。先在纸上推演重复值，再看[窗口对照表](solutions/window-and-prefix.md)。

下面的前缀最大值与后缀最大值法也能线性完成。按 k 个元素一块，分别记每块从左和从右看到的最大值。窗口要么覆盖整块，要么由上一块的后缀和下一块的前缀拼成。额外空间为 O(n)，单调队列只需 O(k)。前后缀法适合整批已知的数据，单调队列还能逐项处理输入。

```python
def maxima(a, k):
    n = len(a)
    left, right = a[:], a[:]
    for i in range(n):
        if i % k:
            left[i] = max(left[i - 1], a[i])
    for i in range(n - 2, -1, -1):
        if (i + 1) % k:
            right[i] = max(right[i + 1], a[i])
    return [max(right[i], left[i + k - 1]) for i in range(n - k + 1)]

assert maxima([4, 2, 2, 5, 1], 3) == [4, 5, 5]
```

## 如何核对代码

题解里的自测用方法名表示调用，Python 的普通方法需先创建 Solution 实例，设计题按给出的操作顺序创建对应对象。链表、树、图以及 knows 等接口使用题目提供的定义。新增 Python 题解适用于 Python 3.10 及以上。输入可能原地修改，重复比较时应重新准备数据。深树用递归时需注意执行环境的栈深限制。

做完后用[十组解题对照](solutions/README.md)解释选择条件，或回到[二分查找演示](../programmer/core/algorithm/0x02.search.md)逐步检查边界。
