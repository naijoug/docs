---
title: Nginx
icon: hashtag

index: true
order: 1

---

客户端请求 `/api/rooms/7`，应用日志里却只有 `/rooms/7`。先看 Nginx 到底转发了什么路径，再检查应用路由。

<!-- more -->

## 两个本地应用，共用一个入口

反向代理接收客户端连接，再向选中的上游发起请求。下面是一份独立练习配置，只监听本机。用同一个 Nginx 模拟两个上游服务，分别监听 9001 和 9002，回显端口和请求路径。

```nginx
events {}

http {
    log_format trace '$request $status $upstream_addr '
                     '$upstream_status $request_time $upstream_response_time';
    access_log logs/access.log trace;

    server {
        listen 127.0.0.1:9001;
        listen 127.0.0.1:9002;
        default_type text/plain;
        return 200 "$server_port $request_uri";
    }

    upstream rooms {
        server 127.0.0.1:9001;
        server 127.0.0.1:9002;
    }

    server {
        listen 127.0.0.1:18763;
        location /api/ {
            proxy_pass http://rooms/;
            proxy_set_header Host $host;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_connect_timeout 2s;
            proxy_read_timeout 10s;
        }
    }
}
```

把文件保存为独立练习目录中的 `nginx.conf`。在该目录创建 `logs` 子目录，用 `nginx -p "$PWD/" -c nginx.conf -t` 检查语法。确认三个测试端口均空闲后，去掉 `-t` 启动。重复访问 `http://127.0.0.1:18763/api/rooms/7?limit=3`，检查回显和日志。预期轮流看到 `9001 /rooms/7?limit=3` 和 `9002 /rooms/7?limit=3`。结束后在同一目录执行 `nginx -p "$PWD/" -c nginx.conf -s quit`。

## 一条斜杠改变了什么

下表仅讨论示例中的普通前缀匹配，没有变量和重写规则。

| proxy_pass 参数 | 上游收到的请求目标 | 原因 |
| --- | --- | --- |
| `http://rooms/` | `/rooms/7?limit=3` | 把匹配的 `/api/` 替换为 `/` |
| `http://rooms` | `/api/rooms/7?limit=3` | 没有指定替换用的 URI，原路径保留 |
| `http://rooms/v1/` | `/v1/rooms/7?limit=3` | 匹配前缀被替换为 `/v1/` |

默认轮询在可用且等权的两个上游之间分配请求。若慢请求长期占用连接，可以测试 `least_conn`，比较各节点活跃连接数和尾部延迟。多个实例不要依赖单机内存保存唯一一份会话状态。

## 用日志缩小故障范围

- 返回 404 时先查 `upstream_status`。若上游也返回 404，对照上表核对它收到的路径。若压根没有上游地址，检查实际命中的 location。
- 连接被拒绝时查看错误日志和上游端口。收到 504 时检查上游建立连接和返回数据各花了多久。`proxy_read_timeout` 限制相邻两次读取之间的等待，持续分段返回的请求可能远超 10 秒。
- **自测**　上游写入成功，代理读响应超时，客户端能否直接再发一次创建请求？先看[错误处理与幂等性](../../../programming/topic/error.md)，用原操作 ID 确认结果。

参考 [proxy_pass 的 URI 规则](https://nginx.org/en/docs/http/ngx_http_proxy_module.html) 与 [负载均衡](https://nginx.org/en/docs/http/load_balancing.html)。

## reference

- [nginx](https://github.com/nginx/nginx)
