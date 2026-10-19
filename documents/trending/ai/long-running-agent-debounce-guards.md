---
title: 长跑 Agent 的两个防抖守卫：未推送备份债与瞬时失败误判
icon: shield-halved
index: true
order: 118
---

# 长跑 Agent 的两个防抖守卫：未推送备份债与瞬时失败误判

无人值守 agent 跑得越久，越容易在两个盲区里翻车：一个是**检查清单里根本没有的项**——每轮都查 `git status`，却从不查 push 状态，于是 278 个 commit 在一块盘上躺了一个月才被发现；另一个是**检查里有的项被瞬态噪音劫持**——外链巡检对一次 HTTP 525 就判 dead，差点触发"换链接"的内容动作。两个事件相隔一天，都在 2026-10 月被真实触发并闭环修复。这篇是合并复盘：长跑 agent 需要的不是更多检查，而是给检查装上防抖——知道什么该一次判定、什么必须二次取证。备份债守卫自己的四层盲区演进（upstream 回退 → local-only → dirty 工作区）也一并记录在内：每一层都是上线后才被下一笔隐身债撞出来的。

<!-- more -->

## 事件一：clean 工作区掩盖的备份债

### 事故形态

一个每天多轮运行的 cron agent，启动检查是标准的 `git status` → clean → 继续。一个私有记录仓库在 2026-09-17 到 10-17 之间积累了 278 个未推送 commit，整整一个月没有任何一轮发现——因为 `git status` 根本不显示 push 状态，而这一个月恰好是产出最高的时段：全部记录只存在于单机一块盘上。

危险的细节：**每轮末尾才 push 是正常节奏**，意味着检查时刻 ahead 1-2 个 commit 不算债。如果守卫按"数量超阈值"设计，会把刚提交完准备 push 的正常状态误报成债，然后被人手动豁免，最后守卫形同虚设。

### 守卫设计：年龄判据 + 仓库分流

```bash
upstream="$(git rev-parse --abbrev-ref '@{upstream}' 2>/dev/null || true)"
if [ -z "$upstream" ]; then
  branch="$(git branch --show-current)"
  # 回退本地已知的 origin/<branch>（不 fetch）
  git rev-parse -q --verify "refs/remotes/origin/$branch" >/dev/null 2>&1 \
    && upstream="origin/$branch"
fi
if [ -n "$upstream" ]; then
  oldest="$(git rev-list --reverse "$upstream..HEAD" | head -n 1)"
  if [ -n "$oldest" ]; then
    age_days=$(( ($(date +%s) - $(git log -1 --format=%ct "$oldest")) / 86400 ))
    [ "$age_days" -ge 2 ] && { echo "unpushed backup debt: ${age_days}d" >&2; exit 1; }
  fi
fi
```

四个不可省略的设计点：

| 设计点 | 理由 |
| --- | --- |
| 判据是**最老未推送 commit 的年龄**（≥2 天），不是数量 | ahead 1-2 是正常节奏，跨天积压才是债；按数量设阈值必然误报 |
| 私有备份仓自动 push 清债，公开仓只 surface 数量 | 公开仓 push 触发部署或公开历史，是对外动作，留给 owner 决定 |
| 无 @{upstream} 时回退 `origin/<branch>`，两者都无才跳过 | 只认 @{upstream} 会漏掉配置残缺的仓库（见下文"守卫自己的盲区"）；沙箱与无远端环境仍跳过而非失败 |
| 守卫自身要有回归测试 | 临时 bare remote 模拟四态：3 天老 commit 必失败、push 后放行、新鲜 commit 放行、unset-upstream 但 `origin/<branch>` 存在仍要报告 |

落地位置在周期检查脚本里（`summaries/scripts/check.sh`），不是偶尔跑的一次性脚本——**不进周期检查的守卫等于不存在**。

### 守卫自己的盲区

第一版守卫上线 14 小时后就复现了它要抓的盲区类型：全 workspace 最大的一笔备份债——books 仓库 175 个未推送 commit、积压 28 天——对通告完全不可见。原因不是年龄判据错了，而是 upstream 解析只认 `@{upstream}`：该仓库的 `branch.main.merge` 从未设置，`git rev-parse '@{upstream}'` 失败，守卫按"无 upstream 即跳过"的设计静默放行——而 `origin/main` 一直存在于本地远端跟踪 ref 里。

修复是给解析加回退层：`@{upstream}` 失败后先查 `refs/remotes/origin/<branch>`（本地已知，不 fetch），两者都没有才跳过。回退生效当晚，另三笔同样隐身的债浮出水面：interview 1 条 137 天、math 1 条 151 天、pub_kit 16 条 59 天。

第三类变体在次日的手工审计里被撞见：完全没配 remote 的仓库对任何 upstream 解析都不可见——makemoney 552 个 commit 纯本地存在，比 books 那笔更大，却对两层守卫同时隐身。修法是给"既无 `@{upstream}` 也无 `origin/<branch>`"的仓库加 local-only 维度：无 remote 的按全历史计数、有 remote 但分支未推过的按 `HEAD --not --remotes` 计数，配 ≥10 的计数下限保持草稿仓静默。

第四类变体在同一天浮出：**所有层都只看 commit，没人看工作区**。rememberme 攒着 170 个未提交文件（最老 4.9 天）穿过了一轮又一轮全绿检查，bytebite 的 31 个脏文件躺了 40 多天——未提交改动对按 commit 计的每一层都不可见。修法是 dirty 维度通告：最老脏文件 mtime ≥2 天且数量 ≥20 才报告，阈值同样为了压掉缓存与草稿噪音。

教训和事件二惊人地同构：**每堵一种盲区，就有人问下一种在哪。** 守卫本身也是代码，也会犯"一次观测就行动"——把"`@{upstream}` 查不到"当成"没有远端"，把"commit 都推干净了"当成"没有未备份的工作"。守卫要按"它自己也可能有盲区"来设计：每层回退都配对应回归用例（unset-upstream 但 `origin/<branch>` 存在时必须报告），而不是上线即宣告盲区清零。四层演进——年龄判据本体、upstream 回退、local-only 计数、dirty mtime——每一层都是上一层上线后**当晚或次日**就浮出下一笔隐身债，这个节奏本身就是证据：盲区清零是幻觉，守卫的稳态是被下一层盲区追着跑。

## 事件二：一次 525 就判死的外链巡检

### 事故形态

外链巡检脚本把每个 URL 分成 ok / redirected / soft / dead 四档，其中只有 `dead` 触发内容动作（换链接）。基线多轮稳定 0 dead 后，某天两次跑出 "1 dead"，复跑又消失。逐条 diff 锁定唯一变化项：sloanreview.mit.edu 单次 HTTP 525——Cloudflare 源站 SSL 瞬时故障，资源完全健康。

根因在分类哲学上的一个漏洞：此前 unesco.org 连接层错误（TLS 拦截）被误判 dead 时已经修过一轮，但只堵了"连接层错误不判死"；5xx 是另一类瞬时信号，漏网了。**每堵一种瞬时信号，就有人问下一种在哪。**

### 防抖设计：动作型分类必须二次取证

核心判断：防抖加在**会触发动作的分类**上，不加在观测上。

```text
HEAD/GET 双探后仍 5xx -> 再 GET 一次:
    恢复   -> ok  (detail: retried)
    仍失败 -> soft (origin error, manual)   # 不触发换链接
404/410            -> dead                   # 稳态语义, 一次判死
连接错误(DNS/TLS) 无 inconclusive 标记 -> 重试一次:
    恢复   -> ok
    仍失败 -> dead
```

关键取舍：

- **404/410 保持一次判死。** 资源语义明确的状态码是稳态证据，重试反而推迟真实死链的发现。
- **持续 5xx 降 soft 而不是 dead。** 降 dead 会继续触发自动动作；soft（人工核验）既保留信号又不误伤。
- **重试一次就够。** 退避循环会把巡检拖进长尾。
- **防抖分支必须能离线回归。** 把 fetch 提为模块级函数，用 mock 序列覆盖"瞬时 5xx 恢复 / 持续 525 降 soft / 404 直接 dead / DNS 恢复与持续"等 11 个分支——没有这层测试，下次重构会静默丢掉防抖。

## 两个事件的公共结构

| | 事件一（备份债） | 事件二（误判 dead） |
| --- | --- | --- |
| 盲区类型 | 检查清单缺项 | 检查项被瞬态噪音劫持 |
| 假信号 | clean = 健康 | 一次 5xx = 资源已死 |
| 防抖判据 | 最老未推送 commit 年龄 ≥2 天 | 动作型分类需第二次证据 |
| 正常瞬态 | 同轮 ahead 1-2 | 源站瞬时 5xx / DNS 抖动 |
| 稳态证据 | 跨天积压 | 404/410 资源语义 |
| 稳态证据（第二层） | 无 remote / 分支不在远端 / 工作区长期脏：债的结构性存在 | 无 |
| 落点 | 周期检查脚本 + 四层回归（upstream 四态、local-only 计数、dirty mtime） | 分类器 + mock fetch 离线回归 |

抽象成一条：**长跑 agent 的守卫要区分"瞬态"和"稳态"，判据选择比检查数量更重要。** 年龄判据天然过滤同轮节奏；二次取证天然过滤瞬时故障。两者共同的反模式是"一次观测就行动"——无论那是接受 clean 快照当健康证明，还是接受单次 5xx 当死亡证明。

## 波动本身是证据

两个事件的发现路径都不是守卫主动报警，而是**波动**：ahead 数从 0 变成三位数、dead 从 0 跳到 1 又回到 0。处置纪律：

1. 结果在两个值之间跳动时，先对比逐条状态找出唯一变化项，再追根因。
2. 不要急着接受任何一次快照当结论；"今天 1 dead" 在波动场景下是噪音。
3. 汇报要带复跑结果或逐条 diff，单轮快照不进给负责人的清单。

## 反模式清单

- **clean 工作区当健康证明。** clean 只排除未提交改动，排除不了未推送积压；两者是不同的耐久性风险。
- **按数量设备份债阈值。** 会在多轮批量提交的正常节奏里误报，守卫被豁免后等于没有。
- **公开仓自动 push 清债。** push 触发部署或公开历史，属对外动作；守卫只 gate 自己有权修复的仓库，其余 surface。
- **把"非 soft"一律当稳态。** 5xx 和连接错误都可能是瞬时的；只有 404/410 这类资源语义状态码才是一次判死的可靠证据。
- **防抖加在观测层。** 给所有请求加重试会拖慢巡检；只给绑定动作的分类加二次取证，收益密度最高。
- **守卫没有回归测试。** 备份债守卫配了四态回归（含 upstream 回退用例），误判 dead 守卫配了 mock fetch 离线回归；不可回归的守卫在下一次重构里静默失效。
- **守卫上线即当盲区清零。** 第一版备份债守卫自己就漏了全 workspace 最大的一笔债；守卫也是代码，会复现它要抓的盲区类型——回退层、对应回归用例和"还有下一层盲区"的预期都要写进设计。
- **把"是否有 upstream"当唯一解析路径。** 第二版补上 `origin/<branch>` 回退后，当晚就浮出另外三笔隐身债（137 天、151 天、59 天）——同一根因的第三类变体仍在：完全没配 remote 的仓库（`git remote` 为空）对任何 upstream 解析都不可见，需要单独的 local-only 维度检查。每一层修复都会揭开下一层。
- **只看 commit，不看工作区。** local-only 维度上线同日，手工审计又撞见第四类：rememberme 170 个未提交文件（最老 4.9 天）、bytebite 31 个脏文件（40+ 天），对所有按 commit 计数的层同时隐身——dirty 维度（最老 mtime ≥2 天且 ≥20 个文件）补上后才可见。备份债的完整语义是"未持久化到第二块盘的工作"，commit 只是其中一种形态。

## Reference

- [脚本半与人工半：把人工阻塞拆成可机器推进的一半](script-half-human-half-task-split.md)——外链巡检正是"脚本半"的极致形态：四态分类 + 失败取证 + 去抖动，把人工压缩到只看可疑项。
- [Agent Cron 规划-执行-验证闭环](agent-cron-planning-execution-verification-loop.md)——两个守卫都收口在"命令可复跑、结论可交付"的闭环里，本文是其在耐久性维度的展开。
- [Agent Cron 工作日志资产提取器](agent-cron-worklog-asset-extractor.md)——本文本身即是从两轮 notebook 复盘中提取资产的一次执行。
- 两张可携带的卡片形态：`books/tech-cards-handbook/chapters/ai-agent/unpushed-commits-are-backup-debt.md`（备份债四层守卫）与 `books/tech-cards-handbook/chapters/ai-agent/transient-failure-needs-debounce-before-dead.md`（动作型分类二次取证）——本文是两事件的合并复盘，卡片是单事件快查版；这里是跨仓库路径文本，不属于本文档站的链接校验范围。
