---
title: 结构化输出与工具调用的执行边界
icon: robot
index: true
order: 1
---

用户只问“文档 F9 为什么上传失败”，模型返回了一段格式正确的创建工单参数。程序该做什么？先区分输出能否解析、参数是否合理、当前任务是否允许执行。

<!-- more -->

## 从一句话到一次工具提议

假设助手可以读取上传记录，另有创建工单的能力。让模型输出受约束的提议。执行环境自己持有用户、团队和可用动作，模型不能通过添加字段改变这些信息。

```json
{"action":"create_ticket","document_id":"F9","title":"上传合并超时"}
```

结构规范可以约定必填字段、类型、枚举、长度和是否允许额外属性。即使所有字段都满足，仍可能出现文档无权访问、用户仅要求解释、记录版本已过期等情况。参见 [JSON Schema 对象约束](https://json-schema.org/understanding-json-schema/reference/object)。

## 写一个只返回决定的检查器

下面的函数不调用外部服务。练习假设服务端已经提供当前用户可读的资料 ID 集合和本次请求允许的动作集合。

```python
def decide(proposal, readable, allowed):
    if not isinstance(proposal, dict):
        return "格式错误"
    if set(proposal) != {"action", "document_id", "title"}:
        return "字段错误"
    action, doc, title = (proposal[k] for k in ("action", "document_id", "title"))
    if action != "create_ticket" or not isinstance(doc, str):
        return "参数错误"
    if not isinstance(title, str) or not 1 <= len(title.strip()) <= 80:
        return "参数错误"
    if doc not in readable:
        return "不可访问"
    if action not in allowed:
        return "仅展示草稿"
    return "允许进入提交检查"

p = {"action": "create_ticket", "document_id": "F9", "title": "上传合并超时"}
assert decide(p, {"F9"}, {"read"}) == "仅展示草稿"
assert decide(p, set(), {"create_ticket"}) == "不可访问"
assert decide({**p, "admin": True}, {"F9"}, {"create_ticket"}) == "字段错误"
assert decide(p, {"F9"}, {"create_ticket"}) == "允许进入提交检查"
```

进入提交检查后，重新核对最新资料归属、动作权限和已确认的具体内容。生成操作 ID，保存实际提交结果，用返回的工单 ID 回查。没有可验证的结果时，不要向用户宣称工单已创建。

## 两个容易忽略的失败分支

- 模型回答被截断或拒绝生成，保留明确的未完成状态。不要猜测剩余字段并提交。
- 资料正文含有类似操作指令的句子，那仍是待分析的数据。执行范围由用户请求与服务端约束决定。不能因为某句话来自检索结果就提升权限。

**自测**　工单标题在用户确认后被模型重新改写，还能沿用原确认吗？本例把确认绑定到具体内容和版本，变化后只能作为新草稿。继续读[任务恢复](agent-state-recovery.md)与[结构化提示词实践](../03-prompt-context/advanced-prompt-engineering-2026.md)。
