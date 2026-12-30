---
title: 关键词、向量召回与重排
icon: robot
index: true
order: 2
---

用户输入“UPLOAD_409，换网络后怎么继续”。错误码要精确匹配，后半句的意思却可能只出现在“断点续传”小节。用两份候选列表试着把证据找全。

<!-- more -->

## 三步解决三个问题

1. **关键词检索**　倒排索引记录词项出现在哪些文档中。BM25 等方法还考虑词项稀有程度、出现次数和文档长度。错误码可额外保留精确字段，避免预处理把下划线和数字拆散。
2. **向量召回**　将问题和资料投到可比较的[向量空间](../01-foundation/embedding-similarity.md)，尝试找回没有直接词面重合的表达。两路都先限定团队、权限和生效版本。
3. **重排**　对合并后的少量候选，更仔细地评价“问题与这一段是否能相互对应”。例如交叉编码器联合读取问题和候选段，通常比直接比较已有向量需要更多计算。

## 不同量纲的分数怎么合并

一条路线返回相关度 13，另一条返回余弦 0.89，不能直接判断哪个更强。倒数排名融合（RRF）按名次加分。对每个列表中排在 r 的片段加 `1/(k+r)`，没有进入该列表就不加分。以下取 k 为 10，排名从 1 开始。

```python
def fuse(rankings, k=10):
    scores = {}
    for ranking in rankings:
        for rank, doc in enumerate(dict.fromkeys(ranking), 1):
            scores[doc] = scores.get(doc, 0) + 1 / (k + rank)
    return sorted(scores, key=lambda doc: (-scores[doc], doc))

lexical = ["错误码表", "续传流程", "旧客户端说明"]
semantic = ["续传流程", "网络诊断", "错误码表"]
assert fuse([lexical, semantic])[:2] == ["续传流程", "错误码表"]
assert "分片冲突处理" not in fuse([lexical, semantic])
```

续传流程得分约为 0.1742，错误码表约为 0.1678。排第一只能表明多路排名有利。若真正解决 409 的“分片冲突处理”没有进任一路候选，重排无法把它补回来。

## 故障定位练习

| 观察 | 下一步 |
| --- | --- |
| 精确错误码查不到 | 检查索引版本、字段分析和是否保留完整编号 |
| 扩大候选后才出现 | 对比候选数量、精确向量搜索结果及延迟 |
| 融合榜有正确片段，模型输入没有 | 检查去重、重排、片段过长和截断策略 |
| 模型输入完整，结论仍相反 | 固定证据与提问，转到[回答评测](answer-evaluation.md) |

**自测**　若同一文档被切成十个高度重叠的块，融合前只按片段 ID 去重能解决吗？还需观察相邻文本重复率。可以限制同一文档占用的候选位，再对确实需要多个段落的问题检查召回损失。

参考 [RRF 公式](https://www.elastic.co/guide/en/elasticsearch/reference/current/rrf.html)和[召回与重排](https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)。
