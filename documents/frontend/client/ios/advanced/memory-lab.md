---
title: iOS 内存排查与页面生命周期
icon: code
index: true
---

退出详情页后，内存曲线停在高位。用一条可观察的引用链区分对象仍然存活、缓存持有和分配器保留容量。

<!-- more -->

## 先复现闭包环

以下 Swift 脚本用弱引用观察对象，分别运行强捕获和弱捕获。最后主动断开实验中的强引用环。

```swift
final class Detail {
    var onFinish: (() -> Void)?
    var visits = 0
    func bind(weakly: Bool) {
        if weakly {
            onFinish = { [weak self] in self?.visits += 1 }
        } else {
            onFinish = { self.visits += 1 }
        }
    }
}
for weakly in [false, true] {
    var page: Detail? = Detail()
    weak var probe = page
    page?.bind(weakly: weakly)
    page?.onFinish?()
    page = nil
    print(probe == nil)
    probe?.onFinish = nil
}
```

预期先打印 false，再打印 true。第一轮 Detail 持有回调，回调又持有 Detail，移除外面的 page 后仍有环。第二轮闭包只观察页面，页面释放后访问会被跳过。

## 在项目里找同一条路径

固定同一台设备和同一组图片，进入退出详情十次。分别在退出后和后台任务结束后查看内存图，追踪仍然存活的控制器。常见入口有定时器、通知订阅、任务闭包和全局字典。把任务结束后的数量与初始值对比。

若模型对象已释放但图片仍在缓存，测量清理缓存前后的实例数与下一次打开速度。若页面退出时工作仍需完成，让生命周期更长的服务持有任务，页面只订阅结果。对照[Swift 并发](../../../../programming/lang/swift/advanced/concurrency.md)处理返回时的版本判断。

参见 [Apple 内存诊断](https://developer.apple.com/documentation/xcode/gathering-information-about-memory-use)。
