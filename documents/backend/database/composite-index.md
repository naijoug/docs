---
title: 联合索引的列顺序
icon: lightbulb
index: true
---

一张表同时支持按会话翻页和按全站时间清理。两条查询都用了时间字段，却未必能共用一条高效的索引。

<!-- more -->

## 按字典序手排

给索引键 (room, sent_at, id) 排序，先出现 (A,10,1)、(A,10,3)、(A,12,4)，再出现 (B,9,2)。同一房间内按时间和 ID 排列。只问所有房间里早于 11 的记录时，符合条件的部分分散在不同房间。

```sql
CREATE INDEX messages_room_time ON messages (room, sent_at, id);
SELECT id, sent_at FROM messages
WHERE room = 'A' AND (sent_at, id) < (12, 4)
ORDER BY sent_at DESC, id DESC LIMIT 2;
```

假设 sent_at 为整数、字段非空，上述四行应返回 ID 3 和 1。时间相同时 ID 是确定次序的第二依据。若游标只用时间 10，翻到下一页可能跳过另一条时间为 10 的记录。

## 决定要不要增加索引

按全站时间清理可评估以 sent_at 开头的索引。先比较访问频率、候选行数和写入代价。没有约束第一列时，优化器仍可能利用索引的部分能力，要检查[实际执行计划](query-plans.md)，不能仅凭列名下结论。

**自测**　如果新需求变成“查房间内某个发送者的最新消息”，把 sender 放在 room 后面会怎样影响原来按整个房间翻页的顺序？

[延伸阅读 · 联合索引的列顺序](https://www.postgresql.org/docs/current/indexes-multicolumn.html)
