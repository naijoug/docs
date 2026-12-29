---
title: 运行循环
icon: hashtag

index: true

---

线程没有工作时可以等待事件，收到输入源或计时器事件后再处理。主线程上的长回调会让后续输入无法及时执行。

<!-- more -->

## 观察一次等待

在命令行运行这段 Swift 示例。先安排一个一次性计时器，再让当前线程的 RunLoop 处理事件。若只让线程 sleep，同一线程上的回调在这段睡眠期间无法执行。

```swift
import Foundation

let timer = Timer.scheduledTimer(withTimeInterval: 0.01, repeats: false) { _ in
    print("tick")
}
RunLoop.current.run(until: Date(timeIntervalSinceNow: 0.1))
timer.invalidate()
```

## 模式与卡顿

每轮运行使用一个模式，只有相应模式下的源和计时器才有机会处理。检查滚动时不触发的计时器，先记录当前模式。下面的 Objective-C 片段将已有计时器加入主循环的公共模式集合，仍不保证准时唤醒。

```objc
#import <Foundation/Foundation.h>
void scheduleTimer(NSTimer *timer) {
    [[NSRunLoop mainRunLoop] addTimer:timer forMode:NSRunLoopCommonModes];
}
```

60 Hz 对应约 16.7 毫秒的显示周期。两次 RunLoop 事件之间可能包含正常休眠，不能直接将整个间隔算成卡顿。结合唤醒后的活动时长、主线程调用栈与实际错过的帧定位阻塞。长期运行的后台线程还需要有效事件源和明确的退出机制。

## 底层实现

> [Swift - RunLoop](https://github.com/apple/swift-corelibs-foundation/blob/main/Sources/Foundation/RunLoop.swift)

> [GNUstep 中的实现](https://github.com/gnustep/libs-base/blob/master/Source/NSRunLoop.m)
