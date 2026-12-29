---
title: 服务框架
icon: box-open

index: false

---

<!-- more -->

## 设计练习

- [让代码分享链接准时失效](share-snippet.md) · 先算容量，再决定缓存放在哪里。
- [短链接的跳转、撤销与缓存](short-link.md)
- [分片上传、断点续传与最终确认](resumable-upload.md)
- [消息通知与事务发件箱](notification-delivery.md)
- [订阅事件、权益与乱序更新](subscription-entitlements.md)
- [AI 聊天的流式响应、断线恢复与分支](chat-stream.md)

**验证方法**　给每一条链路选一个操作，假设服务端刚刚成功、客户端还没收到响应就断网。写下重试时沿用的标识、需要回查的权威记录和不能重复产生的结果。

## 分布式系统原理与实践

推演重复投递和部分成功。

- [复制延迟与写后读](replica-consistency.md)
- [分片键与热点迁移](sharding.md)
- [消息队列的确认、重投与积压](queue-delivery.md)
- [分布式事务与 Saga 补偿](saga.md)

## 可观测性原理与实践

用同一批请求比较错误率和尾部延迟。

- [日志、指标与服务目标](service-signals.md)
- [链路追踪与关键路径](traces.md)
- [尾部延迟与线上故障定位](latency-triage.md)

## 实战练习

- [Go Web 请求与处理器测试](go.md)

## reference

- [Supabase](https://supabase.com) 👉🏻 [🐙](https://github.com/supabase/supabase)
    > Supabase is an open source Firebase alternative.
- [Keycloack](https://www.keycloak.org) 👉🏻 [🐙](https://github.com/keycloak/keycloak)
    > Open Source Identity and Access Management For Modern Applications and Services
- [Upptime](https://upptime.js.org/) 👉🏻 [🐙](https://github.com/upptime/upptime)
    > ⬆️ GitHub Actions uptime monitor & status page by @AnandChowdhary
- [Scalar](https://scalar.com/) 👉🏻 [🐙](https://github.com/scalar/scalar)
    > Scalar is an open-source API platform:　　　　　　   
    > 🌐 Modern Rest API Client　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　 
    > 📖 Beautiful API References　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　
    > ✨ 1st-Class OpenAPI/Swagger Support

## Framework

- [xmpp](https://xmpp.org/)
- [PBootCMS](https://pbootcms.com)

## RPC vs REST

- [Restful API Design References](https://github.com/aisuhua/restful-api-design-references)
- [2015.03.06 WEB 开发中，使用 JSON-RPC 好，还是 RESTful API 好？](https://www.zhihu.com/question/28570307)
- [2014.09.26 谁能用通俗的语言解释一下什么是 RPC 框架？](https://www.zhihu.com/question/25536695)

- RPC : (Remote Procedure Call) 远程过程调用
    * [thrift](https://github.com/apache/thrift)
    * [gRPC](https://github.com/grpc)
        > A high performance, open source universal RPC framework
    * [jsonrpc4j](https://github.com/briandilley/jsonrpc4j)
        > JSON-RPC for Java

- REST (Representational State Transfer) : 表现层状态转化  
    * Resource (资源) 
        > 网络上一个实体（具体信息），每个资源都用一个URI来标识和定位。 
    * Representation (表现层)
        > 资源的表现形式。(HTML，XML，JSON，二进制...) 
    * State Transfer (状态转移) 
        > 客户端所有操作本质上就是用某种方法让服务器中的资源状态发生变化。

## OAuth vs JWT

- [JSON Web Token (JWT) Debugger](https://www.jwt.io/)
- [2018.07.13 全面了解 Token, JWT, OAuth, SAML, SSO](https://zhuanlan.zhihu.com/p/38942172)

- OAuth : 一种开放授权框架，为用户资源的授权定义了一个安全、开放及简单的标准，第三方无需知道用户的账号及密码，就可获取到用户的授权信息，并且这是安全的。
- JWT : 一种认证协议

## Microservices - "微服务"

- [2024-10-29 微服务的本质不是模块的拆分，而是组织架构的拆分](https://baoyu.io/blog/microservices-organizational-structure-split)
- [2023-01-03 You Want Modules, Not Microservices](https://blogs.newardassociates.com/blog/2023/you-want-modules-not-microservices.html)
