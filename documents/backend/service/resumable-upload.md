---
title: 分片上传、断点续传与最终确认
icon: server
index: true
---

一段 1 GiB 的会议录像已传到 96%，网络切换后客户端重启。怎样让它只补传缺失部分，并保证一次上传最多生成一份可见资料？

<!-- more -->

## 先算失败代价

示例选 8 MiB 一片，共 128 片。假设有效上行 16 Mibit/s，忽略请求开销，传完需要 512 秒，重传一片约需 4 秒。并发数设为 4 且每个任务完整缓存一片时，仅分片缓冲约占 32 MiB。提高并发不会把固定的上行带宽也放大四倍。

## 画出服务端状态

```text
接收中 → 合并中 → 已完成 → 索引就绪
   ↓         ↓
 已取消    合并待核实
```

创建时固定 upload_id、所属账号和团队、文件大小、分片大小、目标版本。每条分片记录包含编号、实际长度、内容校验信息与存储返回的标识。服务端以已确认的清单为准，客户端进度条只用于展示。

| 异常 | 恢复动作 | 要保持的条件 |
| --- | --- | --- |
| 第 6 片传完但确认丢失 | 查询清单，相同内容已确认则跳过 | 同一编号不能被两份内容悄悄替换 |
| 本地选中了同名新文件 | 核对文件版本与校验信息，变化则新建任务 | 避免前后两版被拼成一个文件 |
| 合并已经完成，响应超时 | 查询最终对象和提交记录，返回原资料 ID | 重试完成接口不生成第二份资料 |
| 旧客户端恢复时成员已退出 | 重新核对权限，停止后续操作 | 旧任务不能延长成员资格 |

## 验证最后一片

下面的练习按 1 开始编号，只展示清单中编号和长度的判断。实际提交还需检查内容、所有权和当前状态。

```python
def missing_parts(size, part_size, received):
    if size <= 0 or part_size <= 0:
        raise ValueError("需要正数，空文件走独立流程")
    count = (size + part_size - 1) // part_size
    if any(i < 1 or i > count for i in received):
        raise ValueError("分片越界")
    return [i for i in range(1, count + 1)
            if received.get(i) != min(part_size, size - (i - 1) * part_size)]

assert missing_parts(19, 8, {1: 8, 3: 3}) == [2]
assert missing_parts(19, 8, {1: 8, 2: 8, 3: 8}) == [3]
assert missing_parts(16, 8, {1: 8, 2: 8}) == []
```

合并时冻结清单，按编号排列，核对最终长度与内容。可以先将对象写入不可见位置，再用数据库事务登记资料版本和[待处理事件](notification-delivery.md)。定期处理过期分片与孤立对象，保留正在核实的任务。分片协议可对照 [S3 分段上传说明](https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html)，上面的分片与并发数是练习参数。

**自测**　上传完成后立刻问 AI “录像里谁负责发布”，没查到相关内容。先确认转写和[索引发布](../../trending/ai/04-rag-eval/rag-chunking.md)是否完成。文件可下载与内容可检索应分别展示。
