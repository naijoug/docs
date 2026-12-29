---
title: 即时通讯
icon: hashtag

index: true

---

用户发送消息后切换网络，气泡一直转圈。重新连接时，自己的消息出现了两遍，中间还少了别人发的一条。用同一份会话记录处理发送重试、离线补拉和已读回执。

<!-- more -->

## 把三个标识分开

以下是一种单会话内按序展示的设计。服务端为会话维护连续的已提交序号，所有成员看到相同的序号空间。多设备客户端各自保存同步进度。

| 字段 | 谁生成 | 解决的问题 |
| --- | --- | --- |
| `client_id` | 发送端在首次发送前生成并持久化 | 断网重试能否认出同一次发送 |
| `message_id` | 服务端首次接受时生成 | 推送和历史记录是否指向同一条消息 |
| `seq` | 服务端按会话分配 | 展示顺序、缺口检测与补拉起点 |

设备时间可能偏移，客户端时间戳只用作辅助展示。普通数据库自增值可能因为回滚、预分配或提交顺序而出现缺口。如果采用这种标识，应使用服务端返回的同步游标，避免客户端一直等待一个不存在的编号。

## 演练一次确认丢失

1. 客户端把正文和 `client_id=m7` 写到本地待发队列，显示一条发送中的气泡。
2. 服务端用“会话、发送者、client_id”的数据库唯一约束处理并发写入，提交为 `message_id=S42, seq=42`。确认包在途中丢失。
3. 客户端等待超时，保留原气泡并复用 m7 重发。服务端核对内容一致，返回原来的 S42。相同标识对应不同正文时报告冲突。
4. 如果推送先于确认到达，发送方用回传的 m7 关联本地气泡，再按 S42 合并后续记录。确认成功表示已提交，收件设备接收和用户阅读分别需要额外证据。

## 为什么收到 43 也不能跳到 43

设备已经连续保存到 40，重连后先收到 43。若直接从 43 之后补拉，就会漏掉 41 和 42。下面只演示连续游标，假设每个序号都对应一条可见记录或占位事件。

```python
cursor = 40
pending = set()
history = []
for seq in [43, 41, 43, 42, 42]:
    if seq > cursor:
        pending.add(seq)
    while cursor + 1 in pending:
        cursor += 1
        pending.remove(cursor)
    history.append(cursor)
assert history == [40, 41, 41, 43, 43]
assert not pending
```

实际客户端先将消息与游标放进同一个本地事务。收到 43 时从 40 之后补拉，允许实时流和历史记录重叠，按消息 ID 去重。限制等待集合大小，长时间无法补齐时重新同步。撤回后保留带序号的撤回事件或占位，避免留下永久空洞。

## 同步进度与已读进度

同步到 43 只能说明数据已经保存。若用户只看到了 41，就只上报已读到 41。在采用多端共享已读进度的产品中，服务端可以取旧值与新值的较大者，避免离线设备回传旧值导致进度倒退。若用户可以跳读，单个连续已读位置无法准确表示所有已读消息。

**自测**　旧设备报告已读到 39，新设备已经读到 41，同时收到一条重复的 43。预期已读位置仍为 41，连续同步位置仍为 43，列表只出现一条 43。

继续读 [WebSocket 重连](../network/0x03.websocket.md)、[数据库约束与历史分页](../../backend/database/postgres.md)和[超时重试](../../programming/topic/error.md)。

## reference

- [Matrix](https://matrix.org) 👉🏻 [🐙](https://github.com/matrix-org)
    > A new basis for open, interoperable, decentralised real-time communication
- [hello](https://hello.vasanthv.me/) 👉🏻 [🐙](https://github.com/vasanthv/hello)
    > Free group video call for the web. No signups. No downloads.
