---
title: Go 接口、协程与取消
icon: code
index: true
---

同一段汇总代码既要读取真实上传大小，也要接入内存样本。让消费方声明一个只包含必要方法的接口，再约定谁创建通道、谁负责关闭。

<!-- more -->

## 让发送方拥有关闭权

保存为 main.go 后运行 `go run main.go`。计数器只在接收端更新，生产者对每条记录都检查取消路径。

```go
package main
import ("context"; "fmt")

type Source interface { Sizes() []int }
type Batch []int
func (b Batch) Sizes() []int { return b }

func total(ctx context.Context, source Source) (int, error) {
    items := make(chan int)
    go func() {
        defer close(items)
        for _, n := range source.Sizes() {
            select {
            case items <- n:
            case <-ctx.Done(): return
            }
        }
    }()
    sum := 0
    for n := range items { sum += n }
    return sum, ctx.Err()
}
func main() {
    n, err := total(context.Background(), Batch{8,8,3})
    if err != nil || n != 19 { panic("sum") }
    fmt.Println(n)
}
```

Batch 是具有方法的切片类型，满足 Source 的方法集合即可传入。无缓冲通道要求收发双方配合。关闭后 range 结束，接收者可以统一检查是否取消。若返回非空错误，调用方不应把部分和当成完整结果。

## 取消不是强制终止

若发送和取消同时就绪，select 仍可能选中发送。若 Sizes 自身长期阻塞，只检查发送阶段也不能及时停止。真实数据源要把上下文传到实际 I/O。用 `go run -race main.go` 检查运行中遇到的共享读写，不能据一次无报告断言所有路径都安全。

继续读 [Go Web 测试](../../backend/service/go.md) 和 [Go 通道](https://go.dev/tour/concurrency/2)。

## reference

- [Go](https://go.dev) 👉🏻 [🐙](https://github.com/golang/go)
    > The Go programming language
- [💯 Go 语言圣经](https://gopl-zh.github.io/) 👉🏻 [🐙](https://github.com/golang-china/gopl-zh)
    > 📚 Go语言圣经中文版 🇨🇳
- [⭐️ Go 语言设计与实现](https://draveness.me/golang)

<!-- Awesome -->

- [Awesome Go](https://github.com/yinggaozhen/awesome-go-cn)
    > 一个很棒的Go框架、库和软件的中文收录大全。
- [Go 资源精选中文版](https://github.com/golang-china/awesome-go-zh)
    > 📚 Go资源精选中文版(含中文图书大全)
- [Go 学习之路](https://github.com/yangwenmai/learning-golang)
    > Go 学习之路：Go 开发者博客、Go 微信公众号、Go 学习资料（文档、书籍、视频）

<!-- OpenSource Books -->

- [《Go2 编程指南》](https://golang-china.github.io/go2-book/) 👉🏻 [🐙](https://github.com/golang-china/go2-book)
    > 📚 《Go2编程指南》开源图书，重点讲解Go2新特性，以及Go1教程中较少涉及的特性
- [Go 语言之旅](https://tour.go-zh.org) 👉🏻 [🐙](https://github.com/Go-zh/tour)
    > Go 语言官方教程中文版
- [Go 语言中文网标准库中文版](https://studygolang.com/pkgdoc) 👉🏻 [🐙](https://github.com/polaris1119/pkgdoc)
    > go 标准库和部分第三方包的包文档中文翻译
- [《Go 入门指南》](https://github.com/Unknwon/the-way-to-go_ZH_CN)
    > 《The Way to Go》中文译本，中文正式名《Go 入门指南》
- [《Go 编程基础》](https://github.com/unknwon/go-fundamental-programming)
    > 《Go 编程基础》是一套针对 Google 出品的 Go 语言的视频语音教程，主要面向新手级别的学习者。
- [《玩转 GO》](https://github.com/hantmac/Mastering_Go_ZH_CN)
    > 《Mastering GO》中文译本，《玩转 GO》。
- [Go 语言中文文档](https://www.topgoer.com)
- [Practical Go](https://dave.cheney.net/practical-go)
    
## guide

- [Go 包的组织和命名](https://github.com/danceyoung/paper-code/blob/master/package-style-guideline/packagestyleguideline.md)
- [Go Style Decisions](https://google.github.io/styleguide/go/decisions)
- [Standard Go Project Layout](https://github.com/golang-standards/project-layout)
- [golang-rest-api-template](https://github.com/LAA-Software-Engineering/golang-rest-api-template)
    > Template for REST API made with Golang using Gin framework, PostgreSQL database, JWT authentication, Redis cache and MongoDB for logging

## mod

- [go_module 使用及本地包导入](https://github.com/XanderShum/Blog/blob/master/go_module%E4%BD%BF%E7%94%A8%E5%8F%8A%E6%9C%AC%E5%9C%B0%E5%8C%85%E5%AF%BC%E5%85%A5.md)
