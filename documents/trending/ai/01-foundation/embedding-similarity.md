---
title: Embedding 与相似度检索
icon: robot
index: true
order: 2
---

用户问“断网后还能接着传吗”，手册标题却是“分片上传恢复”。两句话共享的字很少，仍可能在向量空间里相近。怎样判断这个相近程度是否值得信任？

<!-- more -->

## 一个词元向量和一段话的向量

语言模型可以按 token ID 查到初始向量，经过多层计算后，同一个词在不同上下文中的表示会变化。检索模型还需要把查询和文档转成可比较的向量。有的模型区分查询与文档前缀，有的从序列表示中汇聚出整段向量。应按模型训练时的约定编码两侧。

下面手工给出二维坐标，只用来演示相似度计算。真实模型的某一维通常没有这么直观的含义。

```python
from math import sqrt

def dot(a, b):
    if len(a) != len(b):
        raise ValueError("维度不同")
    return sum(x * y for x, y in zip(a, b))

def cosine(a, b):
    scale = sqrt(dot(a, a) * dot(b, b))
    if not scale:
        raise ValueError("零向量没有方向")
    return dot(a, b) / scale

query = [1, 0]
docs = {"续传": [4, 1], "上传统计": [6, 8], "会议录音": [0, 3]}
assert max(docs, key=lambda k: dot(query, docs[k])) == "上传统计"
assert max(docs, key=lambda k: cosine(query, docs[k])) == "续传"
print({k: round(cosine(query, v), 3) for k, v in docs.items()})
```

“续传”的余弦约为 0.970，“上传统计”为 0.600。点积却是 4 对 6。因为点积同时受长度影响，先做单位化后，点积才与余弦一致。余弦分值也不能直接解释成回答正确的概率。参见 [Sentence-BERT](https://arxiv.org/abs/1908.10084)。

## 模型换代时为什么要保留两套索引

即使新旧模型输出同样维度，也可能使用不同坐标系。假设文档整体旋转九十度，旧查询仍指向原方向，原本相近的点会突然变远。记录模型版本、归一化方式、分片版本和距离度量，用新模型重新编码文档并配套编码查询。

切换前，固定一组有标准答案的查询，比较新旧检索的命中、延迟和占用。若用近似向量索引，再用同一组向量做小规模精确搜索，区分模型表示不佳与近似搜索遗漏。保留可回退到旧模型和旧索引的成对配置。

**自测**　查询变成具体错误码 `UPLOAD_409`，语义相近的文章是否一定包含精确编号？把它加入[混合检索](../04-rag-eval/hybrid-retrieval.md)的对照集，分别记录关键词与向量返回的文档。
