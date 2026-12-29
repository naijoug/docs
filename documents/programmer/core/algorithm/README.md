---
title: 算法
icon: hashtag

index: false

---

<!-- more -->

## 先证明一步，再选择算法

循环不变量描述每轮开始时仍成立的条件。以合并两个有序数组为例，写指针右边是已经排好的最终后缀，两个读指针之前是未消费的有序前缀。每轮把两个末尾值中的较大者放到空位，最终后缀就多了一项。再证明写入位置不会覆盖未读数据，就可以放心原地修改。[手算一次合并](../../../leetcode/solutions/pointer-invariants.md)。

选方法时，先问最直接的解法重复做了什么。

- 每个窗口都重新扫描一遍，试试[只保留有机会成为最大值的下标](../../../leetcode/solutions/window-and-prefix.md)。
- 搜索的不同分支重复遇到同一组已选元素，检查能否[压缩状态](../../../leetcode/solutions/state-compression.md)。
- 两种操作只在最后一步不同，先写出[子问题与递推关系](../../../leetcode/solutions/dynamic-transitions.md)。
- 求第 n 项而枚举代价太高，检查能否[按上界计数](../../../leetcode/solutions/number-search.md)。

[查看十组对照练习](../../../leetcode/solutions/README.md)

## 算法一览

| algorithm | description
| -- | --
| traverse              | 遍历
| recursion             | 递归
| backtracking          | 回溯
| greedy                | 贪婪
| divide conquer        | 分治
| sort                  | 排序
| search                | 搜索
| dynamic programming   | 动态规划
