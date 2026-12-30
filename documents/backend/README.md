---
title: 后端
icon: cube

index: false

---

<!-- more -->

## catalog

- [系统设计练习 · 让代码分享链接准时失效](service/share-snippet.md)
- [服务器](server/README.md)
- [数据库](database/README.md)
- [服务框架](service/README.md)

## 系统设计案例

| 要解决的问题 | 设计与验证 |
| --- | --- |
| 访问控制 | [账号归属](../programmer/biz/account-identity.md) → [分享撤销](service/short-link.md) |
| 文件交付 | [分片续传](service/resumable-upload.md) → [事务发件箱](service/notification-delivery.md) |
| 多次通知同一订单 | [用周期记录计算权益](service/subscription-entitlements.md) |
| AI 回答只收到半段 | [恢复事件流](service/chat-stream.md) → [区分等待与生成耗时](../trending/ai/02-inference/prefill-kv-cache.md) |

## reference

- [The System Design Primer](https://github.com/donnemartin/system-design-primer)
    > Learn how to design large-scale systems. Prep for the system design interview. Includes Anki flashcards.
- [互联网公司经典技术架构](https://github.com/davideuler/architecture.of.internet-product)
- [深入架构原理与实践](https://github.com/isno/theByteBook)
    > 深入讲解内核网络、Kubernetes、ServiceMesh、容器等云原生相关技术，大厂人都在看的书籍。
- [知乎 - 后端都要学习什么？](https://www.zhihu.com/question/24952874)

## Concept

| abbr | full | description
| -- | -- | --
| -     | Microservice                      | 微服务，独立开发和部署服务的开发体系架构
| SOA   | Service Oriented Architecture     | 面向服务的架构，基于网络通用的通信语言的服务接口，让软件组件可重复利用。
| SOAP  | Simple Object Access Protocol     | 简单对象协议 
| WSDL  | Web Services Description Language | 基于 XML 的 Web 服务描述语言
| ESB   | Enterprise Service Bus            | 企业服务总线
| RPC   | Remote Procedure Call             | 远程过程调用
| REST  | Representational State Transfer   | 表现层状态转化  
| SSO   | Single Sign On                    | 单点登录
| JWT   | JSON Web Token                    | 
| OAuth | Open Authorization                | 
| CMS   | Content Management System         | 内容管理系统
| CRUD  | Create Read Update Delete         | 增删改查
| CORS  | Cross-Origin Resource Sharing     | 跨域资源共享
| NIO   | Non-blocking I/O                  | 非阻塞输入输出（此处指 I/O 模型）
| BIO   | Blocking I/O                      | 阻塞输入输出
| VPC   | Virtual Private Cloud             | 虚拟私有云
