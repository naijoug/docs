---
title: Redis
icon: hashtag

index: true
order: 4

---

一次覆盖写入可能让原本 60 秒后过期的缓存长期保留。先在临时实例里观察键的生命周期，再决定数据结构和淘汰策略。

<!-- more -->

## 按读写问题选类型

| 需求 | 类型与操作 | 设计时要问的问题 |
| --- | --- | --- |
| 读取一份完整的分享内容 | String，`GET` 和 `SET` | 每次都重写完整内容是否划算？ |
| 更新用户资料中的一个字段 | Hash，`HSET` 和 `HGET` | 哪些字段需要一起读？ |
| 保存最近访问记录 | List，`LPUSH` 后 `LTRIM` | 是否允许重复，最多保留多少条？ |
| 判断用户是否在房间中 | Set，`SISMEMBER` | 大集合能否避免一次取回全部成员？ |
| 查询排行榜前十 | Sorted Set，`ZADD` 和 `ZREVRANGE` | 同分时按什么规则排序？ |

## 在 redis-cli 里复现 TTL 丢失

只在独立练习实例执行。下面使用同一个示例键，执行完删除它。

```text
SET lesson:snippet:7 v1 EX 60
TTL lesson:snippet:7
SET lesson:snippet:7 v2
TTL lesson:snippet:7
SET lesson:snippet:7 v3 EX 60
SET lesson:snippet:7 v4 KEEPTTL
TTL lesson:snippet:7
DEL lesson:snippet:7
TTL lesson:snippet:7
```

连续执行时，第一次 TTL 接近 60。普通 SET 覆盖后变成 `-1`，表示键存在且没有过期时间。重新设置期限后，`KEEPTTL` 沿用已有期限。删除后返回 `-2`，表示键不存在。如果键已不存在，`KEEPTTL` 没有旧期限可以保留。

应用写入新缓存时可一次提交值和期限。拆成 SET 和 EXPIRE 两步，中途进程退出就可能留下永久键。对于[到期分享链接](../service/share-snippet.md)，更新时不能重置完整有效期，要按原始到期时刻计算剩余时间。

## 键为什么提前消失

**过期**由期限触发。Redis 在访问时检查，也会主动抽样清理。**淘汰**由内存压力触发，键在期限内也可能被移除。`allkeys-lru` 从所有键中近似选择最近少用的键，`volatile-lru` 的候选仅限有过期时间的键。`noeviction` 在内存不足时会拒绝需要新增内存的写入。

**自测**　把唯一一份订单处理记录和图片缓存放在采用 `allkeys-lru` 的同一实例，给记录设置永久有效，能否保证重复请求一定被识别？仍可能被淘汰。把业务唯一性放到[持久化数据库的约束](postgres.md)中，缓存丢失后应能重建。持久化快照和追加日志用于恢复数据，无法代替业务约束。

参考 [SET 选项](https://redis.io/docs/latest/commands/set/) 和 [Redis 内存淘汰](https://redis.io/docs/latest/develop/reference/eviction/)。继续阅读[缓存一致性](../../programming/topic/cache.md)。
## 常用命令速查

``` shell
# redis cli 连接本地 redis (host: 127.0.0.1 port: 6379)
$ redis-cli
```

``` shell
## Key
> DEL <key>         # 删除一个键值
## String
## 字符串: 存储一个字符串
> SET <key> <value>     # 设置一个键值
> GET <key>             # 查询一个键值
> GETSET <key> <value>  # 在一个已存在的键上，返回旧的值，设置为新的值
> MSET <key> <value> [<key2> <value2> ...] # 设置多个键值
> MGET <key> [<key2> ...] # 查询多个键值
> APPEND <key> <value> # 在一个已存在字符串后面追加内容
## List
##  列表: 存储一个数组类型 ["one", "two"]
> LPUSH <key> <value> [value2 ...]  # 在列表头部添加一个元素
> RPUSH <key> <value> [value2 ...]  # 在列表尾部添加一个元素
> LPOP <key> # 在列表头部删除一个元素
> RPOP <key> # 在列表尾部删除一个元素
> LLEN <key> # 查询列表长度
> LRANGE <key> <start> <stop> # 查询指定范围的列表元素
## Set
##  无序集合: 存储一个集合类型(元素不能重复)
> SADD <key> <member> [<member2> ...] # 添加集合成员
> SCARD <key> # 查询集合数量
> SDIFF <key1> <key2> # 返回两个集合的差异
> SMEMBERS <key> # 查询集合的所有成员
> SPOP <key> # 移除集合中的一个随机元素
> SISMEMBER <key> <member> # 判断 member 是否为集合中的元素
> SREM <key> <member> [<member2> ...] # 移除集合中的元素
## SortedSet
##  有序集合: 存储一个有序集合类型(元素不能重复，按照分数从小到大排序)
> ZADD <key> <score> <member> [<score2> <member2>] # 添加有序集合成员
> ZCARD <key> # 查询有序集合元素数
> ZRANGE <key> <start> <stop>
> ZREM <key> <member> [<member2> ...] # 移除有序集合中的元素
> ZSCORE <key> <member> # 查询有序集合中元素的分数
## Hash
##  哈希表: 存储一个字典类型 {"field": "value"}
> HSET <key> <field> <value> [<field2> <value2> ...] # 设置多个哈希表的字段和值
> HEXISTS <key> <field> # 查询哈希表是否存在某个字段名
> HGETALL <key>         # 查询哈希表所有字段和值
> HGET <key> <field>    # 查询哈希表指定字段名的值
> HMGET <key> <field> [<field2> ...] # 查询哈希表多个字段名的值
> HLEN <key>  # 查询哈希表字段数量
> HKEYS <key> # 获取哈希表所有字段名
> HVALS <key> # 获取哈希表所有值
```

## reference

- [redis](https://github.com/redis/redis)
    > Redis is an in-memory database that persists on disk. The data model is key-value, but many different kind of values are supported: Strings, Lists, Sets, Sorted Sets, Hashes, Streams, HyperLogLogs, Bitmaps.
- [Redis 中文文档](https://www.redisio.com/)
- [redis7.0-chinese-annotated](https://github.com/CN-annotation-team/redis7.0-chinese-annotated)
    > Redis 7.0.5 版本——中文注释，持续更新！欢迎参与本项目！🍭🍭🍭
