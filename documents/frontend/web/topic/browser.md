---
title: 浏览器从响应到绘制
icon: hashtag

index: false

---

网络面板显示 HTML 已经下载完，页面却还在白屏。接下来要区分资源有没有到达、主线程能否处理它，以及界面是否已经绘制。

<!-- more -->

## 从字节到像素

| 阶段 | 产生什么 | 常见干扰 |
| --- | --- | --- |
| 解析 HTML | DOM 和后续资源请求 | 普通同步脚本可能暂停解析 |
| 处理样式 | CSS 规则与每个元素的计算样式 | 关键样式表可能推迟首次渲染 |
| 布局 | 各盒子的几何尺寸和位置 | 图片尺寸晚到引起布局变化 |
| 绘制与合成 | 绘制指令、栅格内容与最终画面 | 大范围重绘、昂贵滤镜和过多图层 |

解析、请求和渲染可以交错进行。首屏出现后，字体或数据返回也可能再次触发布局。修改 DOM 后立刻读取依赖几何信息的属性，浏览器可能需要同步完成样式和布局计算。批量操作时先收集尺寸，再统一修改，避免反复读写。

## 用一个按钮观察事件传播

把下面片段保存为 HTML，打开控制台后点击按钮内的数字。事件先沿祖先向下捕获，再到达目标，随后向上冒泡。

```html
<div id="rooms">
  <button data-id="7">未读 <span>3</span></button>
</div>
<script>
  const list = document.querySelector("#rooms");
  list.addEventListener("click", () => console.log("capture"), true);
  list.addEventListener("click", event => {
    const button = event.target.closest("button[data-id]");
    if (!button || !list.contains(button)) return;
    console.log(button.dataset.id, event.currentTarget.id);
  });
</script>
```

预期依次输出 capture 和 `7 rooms`。target 可能是 span，currentTarget 指向监听所在的容器。委托给父元素后，新插入的按钮也能复用这段逻辑。用原生 button 让键盘激活也能触发点击。

## 如何缩小白屏原因

先在网络面板看文档和脚本的状态、实际返回类型及等待时间，再用 Performance 记录检查脚本执行、样式计算和布局耗时。若入口脚本拿到了 200，响应正文却是 HTML，优先检查[部署路径](vite.md)和服务端回退规则。

**自测**　将同步脚本改成 defer，为什么页面仍可能卡顿？加载与解析可以重叠，脚本真正执行时仍然可能占用主线程。对照[事件循环](../../../programming/lang/javascript/advanced/event-loop.md)、[HTTP 缓存](../../../programmer/network/0x01.http.md)与 [MDN 浏览器工作过程](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work)。

## reference

- [Tampermonkey](https://www.tampermonkey.net)
    > 一款免费的浏览器扩展和最为流行的用户脚本管理器
- [Greasy Fork](https://greasyfork.org/zh-CN)
    > 这里是一个提供用户脚本的网站。用户脚本是一段代码，它们能够优化您的网页浏览体验。
- [OpenUserJS](https://openuserjs.org)
- [全网最详细的谷歌插件开发小册](https://gitee.com/linwu-hi/coding-time-chrome)

------

- [2023-07-26 Chrome 浏览器运行原理你了解多少？](https://mp.weixin.qq.com/s/wjrcO2Ej7BEThWVsCnXEtA)

## extensions

- [Chrome Extensions](https://developer.chrome.com/docs/extensions)
- [WXT](https://wxt.dev/) 👉🏻 [🐙](https://github.com/wxt-dev/wxt)
    > ⚡ Next-gen Web Extension Framework
- [Plasmo](https://www.plasmo.com/) 👉🏻 [🐙](https://github.com/PlasmoHQ/plasmo)
    > 🧩 The Browser Extension Framework

## tools

- [FilePizza](https://file.pizza/) 👉🏻 [🐙](https://github.com/kern/filepizza)
    > 🍕 Peer-to-peer file transfers in your browser
- [Authenticator](https://authenticator.cc/) 👉🏻 [🐙](https://github.com/Authenticator-Extension/Authenticator)
    > Authenticator generates 2-Step Verification codes in your browser.
