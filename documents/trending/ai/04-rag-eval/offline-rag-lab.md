---
title: 离线检索实验 · 资料找对了，回答为何还会错
icon: robot
index: true
order: 4
---

用五段虚构手册和四个问题做一次 20 分钟的排查练习。只需要 Python 3.9 或以上版本。代码在内存中运行，不联网、不调用模型，也不读取本地知识库。

<!-- more -->

## 先猜两个结果

团队 T1 使用手册第 3 版。问题是“撤销后还能打开吗，已下载的副本会消失吗？”需要同时依据 B 和 C 才能答全。先预测只取排名第一的片段时会缺哪条证据，再想一想，即使取到了两段，回答是否就一定正确。

本实验用人工关键词交集代替真实检索器，用预先写好的候选答案代替模型输出。这样可以一次只改变一个条件。评测器只会比对本例定义的标准结论，无法自动理解任意自然语言。

## 在本地重放

保存为 `evidence.py`，执行 `python3 evidence.py`。保留默认断言设置，程序会打印八行结果。先不要改断言。每条资料依次是团队、版本、关键词和原文。评分时将多条结论拆成独立的“证据 ID、结论”对。

```python
docs = {
    "A": ("T1", 3, {"默认", "期限"}, "默认七天到期"),
    "B": ("T1", 3, {"撤销", "读取"}, "撤销后拒绝新读取"),
    "C": ("T1", 3, {"下载", "副本"}, "已下载副本不会消失"),
    "D": ("T1", 2, {"默认", "期限", "撤销"}, "旧版默认三天到期"),
    "E": ("T2", 3, {"撤销", "读取", "下载", "副本"}, "其他团队的内部规则"),
}

def retrieve(terms, team, version, k):
    ranked = []
    for key, (owner, rev, tags, _) in docs.items():
        if owner != team or rev != version:
            continue
        score = len(terms & tags)
        if score:
            ranked.append((-score, key))
    return [key for _, key in sorted(ranked)[:k]]

def grade(gold, evidence, claims):
    if not gold:
        return "正确保留未知" if not claims else "无依据作答"
    if not gold.issubset(evidence):
        return "缺少证据"
    if any(key not in evidence or docs[key][3] != text for key, text in claims):
        return "结论与证据不符"
    if not gold.issubset({key for key, _ in claims}):
        return "回答不完整"
    return "通过"

def run(terms, gold, claims, k=2):
    evidence = retrieve(terms, "T1", 3, k)
    assert not {"D", "E"}.intersection(evidence)
    result = grade(gold, evidence, claims)
    print(evidence, result)
    return result

terms = {"撤销", "读取", "下载", "副本"}
facts = [("B", "撤销后拒绝新读取"), ("C", "已下载副本不会消失")]
assert run({"默认", "期限"}, {"A"}, [("A", "默认七天到期")]) == "通过"
assert run({"撤销", "读取"}, {"B"}, facts[:1]) == "通过"
assert run(terms, {"B", "C"}, facts[:1], k=1) == "缺少证据"
assert run(terms, {"B", "C"}, facts[:1]) == "回答不完整"
wrong = [facts[0], ("C", "已下载副本也会消失")]
assert run(terms, {"B", "C"}, wrong) == "结论与证据不符"
assert run(terms, {"B", "C"}, facts) == "通过"
assert run({"延期", "一个月"}, set(), []) == "正确保留未知"
assert run({"延期", "一个月"}, set(), [("A", "可以延期")]) == "无依据作答"
```

## 读懂第三到第六行

| 行 | 证据 | 结果 | 下一个实验 |
| --- | --- | --- | --- |
| 3 | B | 缺少证据 | 把 k 从 1 改为 2，保持回答不变 |
| 4 | B、C | 回答不完整 | 查看是否覆盖两个子问题 |
| 5 | B、C | 结论与证据不符 | 对照 C 的原句，核对否定词 |
| 6 | B、C | 通过 | 保留为以后改动的回归样本 |

第三行有两个问题，评测器按顺序只报告第一个。修复检索之后，第四行才暴露漏答。这也是排查时要保存问题、候选片段、最终上下文与回答的原因。

## 再做三个有预期的改动

1. 以第二行的“撤销、读取”为起点，加上“下载”和“副本”两个词，观察为什么其他团队的 E 即使重合词更多也不会进入候选。真实系统中，团队和可见范围来自可信的成员关系，不能让提问文本自行指定。
2. 把 T1 的版本参数改为 2，单独执行 `retrieve({"默认", "期限"}, "T1", 2, 2)`，应只返回 D。若第 3 版用户仍看到“三天”，检查索引和缓存中的版本字段。
3. 将 C 的候选结论换成语义相同的“设备上的文件仍在”。精确匹配会误报，记录这条误判。生产评测可增加可接受表述、结构化事实对比和人工复核。

若要接真实模型，先固定候选证据，只替换回答生成步骤，再单独替换检索器。用同一组问题比较[证据召回和回答质量](answer-evaluation.md)，观察[每次有效回答的成本](../02-inference/model-routing-cost.md)。
