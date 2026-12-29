---
title: 事务隔离与并发写入
icon: lightbulb
index: true
---

管理员同时打开两个窗口，两边都看到只剩一个名额。把查询和写入放在事务里，能否阻止两人同时占用最后一个位置？

<!-- more -->

## 画出两笔事务

以 PostgreSQL 为例，读取已提交级别下每条语句可以看到不同的已提交快照。A、B 分别读到 remaining 为 1，然后各自按旧值写入 0，并各插入一条成员记录。最终余额看起来正常，实际却多发了一个名额。

让检查和扣减发生在同一条更新里。对同一行发生竞争时，后到的更新者等待并重新检查条件。只有返回了行，才在同一事务内新增成员。任一操作失败就回滚。

```sql
UPDATE quota SET remaining = remaining - 1
WHERE team_id = 7 AND remaining > 0
RETURNING remaining;
```

## 一致快照也有边界

可重复读能稳定观察同一快照。但若两个值班员都看到对方仍在岗，各自修改自己的行退出，两个写入可以不冲突，却破坏至少一人在岗的约束。可以锁定共同的协调记录，或使用可串行化隔离并为冲突准备整笔重试。

**自测**　客户端没收到提交响应，再扣一次是否安全？名额约束只能防止余额为负，还需对同一申请的业务 ID 去重。参照[错误处理](../../programming/topic/error.md)。

[延伸阅读 · 事务隔离与并发写入](https://www.postgresql.org/docs/current/transaction-iso.html)
