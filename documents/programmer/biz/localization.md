---
title: 本地化与跨时区提醒
icon: hashtag

index: true

---

同一场线上分享会，洛杉矶的同事看到周日晚上，上海的同事看到周一上午。界面切换到英文时，日程也要跟着移动吗？先把语言、地区、时区和业务时间拆开。

<!-- more -->

## 存绝对时刻还是当地时间

| 需求 | 需要保存 | 变更时的行为 |
| --- | --- | --- |
| 一场已确定的会议 | 确定的时间点，必要时保留原时区 | 各地展示不同，指向同一时刻 |
| 每周一上午九点的团队周报 | 规则、当地时间和团队时区标识 | 按当地日历求下一次，再换成时间点 |
| 用户生日 | 年月日或月日 | 不把午夜换算到另一个时区 |
| 每次打开资料后的 24 小时 | 起始时间点和持续时长 | 按实际经过的时间计算 |

例如会议在 `2025-01-06 02:00 UTC` 开始。按当天时区规则，洛杉矶是 1 月 5 日 18:00，上海是 1 月 6 日 10:00。把语言从中文切到英文只应改变格式和文案。

## 用一次夏令时切换验证

在有时区数据库的 Python 3.9 及以上环境执行。分别计算第二天当地九点和实际经过 24 小时的结果。

```python
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

la = ZoneInfo("America/Los_Angeles")
start = datetime(2025, 3, 8, 9, tzinfo=la)
tomorrow = datetime(2025, 3, 9, 9, tzinfo=la)
utc = timezone.utc
elapsed = tomorrow.astimezone(utc) - start.astimezone(utc)
after_24h = (start.astimezone(utc) + timedelta(hours=24)).astimezone(la)
assert elapsed == timedelta(hours=23)
assert after_24h.hour == 10
```

跨越拨快时钟的那一天，固定间隔会让周报晚到一小时。对跳过或重复出现的当地时刻，还要明确产品选择。例如不存在的时间顺延至首个有效时刻，重复时只发第一次。给每次计划生成唯一编号，避免重复通知。时区规则可查 [IANA 时区数据库](https://www.iana.org/time-zones)。

## 翻译也有边界用例

给翻译者整句模板和变量含义，例如“来自团队的未读消息数”，让目标语言选择语序与复数形式。英文 1 条与 2 条的词形不同，其他语言可能有更多类别。金额同时保存币种与数值，改变显示地区不应自动兑换币种。双向文本中把文件名、数字或用户名作为独立片段处理。

**自测**　用 0、1、2、11、超长团队名和阿拉伯语界面测试[通知预览](../../backend/service/notification-delivery.md)。检查复数、截断、阅读方向以及日期是否被错误地按语言推断。参考 [CLDR 复数规则](https://cldr.unicode.org/index/cldr-spec/plural-rules)和 [W3C 双向文本说明](https://www.w3.org/International/articles/inline-bidi-markup/)。

## reference

- [weblate](https://weblate.org) 👉🏻 [🐙](https://github.com/WeblateOrg/weblate)
    > Web based localization tool with tight version control integration.
