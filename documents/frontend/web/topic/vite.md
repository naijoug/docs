---
title: Vite 开发、构建与子路径部署
icon: hashtag

index: true

---

本地开发可以打开页面，放到站点的子目录却只有白屏。先比较构建后的资源 URL 和浏览器实际请求路径，再检查框架代码。

<!-- more -->

## 用最小项目复现

在已有 Vite 开发依赖的独立练习项目中准备两个文件。入口 `index.html` 如下。

```html
<!doctype html>
<meta charset="utf-8">
<div id="app"></div>
<script type="module" src="/src.js"></script>
```

`src.js` 把构建时注入的公共路径展示出来。

```js
document.querySelector("#app").textContent = import.meta.env.BASE_URL;
```

| 命令 | 用途 | 观察点 |
| --- | --- | --- |
| `npx vite` | 启动开发服务器 | 浏览器按模块请求，修改源码后观察更新 |
| `npx vite build --base=/notes/` | 生成生产文件 | 查看 dist/index.html 中脚本地址是否以 /notes/ 开头 |
| `npx vite preview --base=/notes/` | 本地预览产物 | 打开终端输出的站点下 /notes/，正文也应显示 /notes/ |

开发时能找到源码，只能证明开发模块解析成功。生产部署需要服务器将构建产物映射到相同的子路径。preview 适合检查产物，无法自动复刻线上代理规则。

## 三种容易混淆的故障

1. 首页可打开但 JS 请求 404，检查部署前缀和静态目录。
2. 静态文件可加载，刷新 `/notes/rooms/7` 却 404，确认是否使用历史路由，是否需要对页面路径提供入口回退。
3. JS 请求状态 200，响应却是 HTML，检查回退规则是否误吞资源请求。[Nginx 路径转发](../../../backend/server/web/nginx.md)可以帮助定位。

**自测**　页面部署在 /notes/，代码写死 `fetch('/api/rooms')`，是否会自动请求 /notes/api/rooms？以斜杠开头的 URL 从站点根解析，接口路径应单独约定。构建时进入浏览器的配置也不能用来保管秘密。

参考 [Vite 公共基础路径](https://vite.dev/guide/build.html)。

## reference

- [Vite](https://vitejs.dev/) 👉🏻 [🐙](https://github.com/vitejs/vite)
    > Next generation frontend tooling. It's fast!
