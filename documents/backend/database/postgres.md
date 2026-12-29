---
title: Postgres
icon: hashtag

index: true
order: 6

---

一个会话已经有十万条消息，打开页面只看最近三条。要判断查询是否划算，先看数据库为了找到这三条读了多少行。

<!-- more -->

## 从查询写出约束

设每个会话有自己的递增序号 `seq`。主键 `(room_id, seq)` 保证同一会话中序号唯一。客户端重试沿用 `client_id`，另用唯一约束防止同一发送者的消息重复落库。这两种标识分别解决[排序和去重](../../programmer/biz/im.md)。

在单独的 PostgreSQL 会话里连续执行下面的实验。使用临时表，最后回滚。实验先省略主键，以便观察加索引前的计划。

```sql
BEGIN;
CREATE TEMP TABLE chat_demo (
    room_id integer NOT NULL,
    seq bigint NOT NULL,
    sender_id integer NOT NULL,
    client_id text NOT NULL,
    body text NOT NULL,
    UNIQUE (room_id, sender_id, client_id)
);
INSERT INTO chat_demo
SELECT 7, n, 1, 'm-' || n, 'message ' || n
FROM generate_series(1, 100000) AS g(n);
ANALYZE chat_demo;

EXPLAIN (ANALYZE, BUFFERS)
SELECT seq, body FROM chat_demo
WHERE room_id = 7 ORDER BY seq DESC LIMIT 3;

ALTER TABLE chat_demo ADD PRIMARY KEY (room_id, seq);
EXPLAIN (ANALYZE, BUFFERS)
SELECT seq, body FROM chat_demo
WHERE room_id = 7 ORDER BY seq DESC LIMIT 3;

SELECT seq FROM chat_demo
WHERE room_id = 7 AND seq < 99998
ORDER BY seq DESC LIMIT 3;
ROLLBACK;
```

## 自下而上读执行计划

1. 先看扫描节点的 `actual rows` 与 `loops`。前者是每轮平均输出行数，结合过滤掉的行数理解扫描工作量。已有的唯一索引按发送者和客户端标识排列，无法直接提供会话内的序号顺序。
2. 第一条计划常见顺序扫描加排序。即使排序只保留最大的三条，也需要检查所有候选。第二条可沿主键 B 树反向扫描，在得到三条后停止。索引还要占空间，并增加写入维护成本。
3. 对比 `Buffers` 中的块访问，再比较耗时。临时表使用本地缓冲区。缓存冷热和数据分布都会影响结果，优化器也可能在小表上选择顺序扫描。`EXPLAIN ANALYZE` 会实际执行语句，检查写操作时尤其要小心。

本例在 PostgreSQL 16 的一次本地运行中，扫描节点有如下变化。最后返回的始终只有三行。

| 计划 | 扫描节点 | 扫描节点实际输出 | 后续操作 |
| --- | --- | --- | --- |
| 添加主键前 | Seq Scan | 100000 行 | Sort 取前三条，再 Limit |
| 添加主键后 | Index Scan Backward | 3 行 | 直接 Limit |

## 下一页为什么不直接跳过三条

第一页序号为 100000、99999、99998。若此时插入 100001，再用 `OFFSET 3` 会重新读到 99998。用上页末尾的序号作为游标，严格小于它，得到 99997、99996、99995。若排序字段为可能重复的时间戳，需要加唯一标识共同排序并传递复合游标。

**自测**　两个事务同时检查同一个客户端标识，都查到不存在，能否都插入成功？唯一约束会仲裁冲突。若先写入者提交，另一方需处理冲突并核对已有内容。若先写入者回滚，等待者可以继续。仅靠应用预查询无法保证唯一。

参考 [执行计划](https://www.postgresql.org/docs/current/using-explain.html)、[索引与排序](https://www.postgresql.org/docs/current/indexes-ordering.html)和[事务隔离](https://www.postgresql.org/docs/current/transaction-iso.html)。

## reference

- [PostgresApp](http://postgresapp.com) 👉🏻 [🐙](https://github.com/PostgresApp/PostgresApp)
    > The easiest way to get started with PostgreSQL on the Mac
- [Postgres Language Server](https://pgtools.dev/) 👉🏻 [🐙](https://github.com/supabase-community/postgres-language-server)
    > A Language Server for Postgres
