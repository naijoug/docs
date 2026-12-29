---
title: Go Web 请求与处理器测试
icon: code
index: true
---

资料库只开放一个读取进度的接口。先把请求方法、参数和返回值写成用例，再启动真实服务。下面在内存中测试，不需要开放端口。

<!-- more -->

## 表驱动测试

保存为 `progress_test.go`，运行 `go test progress_test.go`。

```go
package progress
import ("net/http"; "net/http/httptest"; "testing"; "io")

func progress(w http.ResponseWriter,r *http.Request) {
    if r.Method != "GET" {
        w.Header().Set("Allow","GET")
        http.Error(w,"method",405)
        return
    }
    if r.URL.Query().Get("id") != "7" { http.NotFound(w,r); return }
    w.Header().Set("Content-Type","application/json")
    io.WriteString(w,`{"received":19}`)
}

func TestProgress(t *testing.T) {
    for _, c := range []struct{method,url string; code int}{
        {"GET","/progress?id=7",200},
        {"GET","/progress?id=8",404},
        {"POST","/progress?id=7",405},
    }{
        w:=httptest.NewRecorder()
        progress(w,httptest.NewRequest(c.method,c.url,nil))
        if w.Code!=c.code {t.Errorf("%s: %d",c.url,w.Code)}
        if c.code==200 && w.Body.String()!=`{"received":19}` {t.Error("body")}
    }
}
```

## 从测试替身到服务

示例只处理固定记录，外层路由负责选择处理器。接入数据源后，先根据已验证身份限定团队，再查资料。把请求的 context 传给数据库调用，区分找不到、超时和内部错误。

Recorder 能记录响应头、状态和正文，无法验证网络断开、代理超时或真实连接复用。把这些留给独立集成测试。对照[通道取消](../../programming/lang/go.md)与 [httptest](https://pkg.go.dev/net/http/httptest)。

## reference

- [Build Web Application With Golang](https://github.com/astaxie/build-web-application-with-golang)
    > A golang ebook intro how to build a web with golang
- [7 天用 Go 从零实现系列](https://geektutu.com/post/gee.html) 👉🏻 [🐙](https://github.com/geektutu/7days-golang)
    > 7 days golang programs from scratch (web framework Gee, distributed cache GeeCache, object relational mapping ORM framework GeeORM, rpc framework GeeRPC etc) 7天用Go动手写/从零实现系列
- [Go Web 编程入门指南](https://github.com/kevinyan815/go_web_programming)

<!-- OpenSource on Go -->

- [SeaweedFS](https://github.com/seaweedfs/seaweedfs)
    > SeaweedFS is a fast distributed storage system for blobs, objects, files, and data lake, for billions of files! Blob store has O(1) disk seek, cloud tiering. Filer supports Cloud Drive, cross-DC active-active replication, Kubernetes, POSIX FUSE mount, S3 API, S3 Gateway, Hadoop, WebDAV, encryption, Erasure Coding.
- [File Browser](https://filebrowser.org) 👉🏻 [🐙](https://github.com/filebrowser/filebrowser)
    > 📂 Web File Browser
- [Go Admin](https://www.go-admin.com)👉🏻 [🐙](https://github.com/GoAdminGroup/go-admin)
    > A golang framework helps gopher to build a data visualization and admin panel in ten minutes
    
## frameworks

- [go-zero](https://go-zero.dev) 👉🏻 [🐙](https://github.com/zeromicro/go-zero)
    > A cloud-native Go microservices framework with cli tool for productivity.
- [Gorm](https://gorm.io/) 👉🏻 [🐙](https://github.com/go-gorm/gorm)
    > The fantastic ORM library for Golang, aims to be developer friendly
- [Gin](https://gin-gonic.com) 👉🏻 [🐙](https://github.com/gin-gonic/gin)
    > Gin is a HTTP web framework written in Go (Golang). It features a Martini-like API with much better performance -- up to 40 times faster. If you need smashing performance, get yourself some Gin.
- [Echo](https://echo.labstack.com) 👉🏻 [🐙](https://github.com/labstack/echo) [🇨🇳](https://github.com/hilaily/echo-intro)
    > High performance, extensible, minimalist Go web framework
