---
title: url_launcher
icon: hashtag

index: true

---

<!-- more -->

## url_launcher

- [url_launcher](https://pub.dev/packages/url_launcher)
    > A Flutter plugin for launching a URL.
    > Flutter 官方插件，用于唤起 URL 

## usage

> 添加 url_launcher 依赖

```shell
flutter pub add url_launcher
```

下面只构造 URI，示例号码用于演示，不自动触发外部操作。实际应用在用户点击后把目标传给 launchUrl，处理返回 false 和平台异常。方案是否可用取决于设备、权限和已安装应用。动态构造查询参数时按目标 URI 约定编码。

### 打开网页

```dart
final target1 = Uri.parse('https://example.org/');
```

### 打电话

```dart
final target2 = Uri.parse('tel:+12025550123');
```

### 发短信

```dart
final target3 = Uri.parse('sms:+12025550123');
```

### 发邮件

```dart
final target4 = Uri.parse('mailto:reader@example.org');
```

### 打开地图

```dart
final target5 = Uri.parse('https://www.openstreetmap.org/?mlat=31.23&mlon=121.47');
```

------

## webview_flutter

外部唤起适合交给独立应用处理。若需要在应用内维护网页历史，应单独设计允许的导航范围、返回键行为和错误页面。
