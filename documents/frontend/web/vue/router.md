---
title: Vue Router 参数变化与组件复用
icon: hashtag

index: true

---

从 `/rooms/7` 跳到 `/rooms/8`，地址变了，页面却还显示会话 7。两条地址可以命中同一条路由记录，组件实例会被复用，只在挂载时读取一次参数就容易漏更新。

<!-- more -->

## 用内存历史验证路线

下面的脚本保存为 `router.mjs`，在安装了 Vue 3 和 Vue Router 的项目中执行 `node router.mjs`。内存历史不依赖浏览器地址栏，适合测试路径和参数。

```js
import { createRouter, createMemoryHistory } from "vue-router";

const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ name: "room", path: "/rooms/:id", component: { render: () => null } }]
});

await router.push({ name: "room", params: { id: "7" } });
const first = router.currentRoute.value;
await router.push("/rooms/8");
const next = router.currentRoute.value;
console.assert(first.matched[0] === next.matched[0]);
console.assert(first.params.id === "7" && next.params.id === "8");
```

## 在组件内监听具体输入

用下面的组件作为真实详情页。immediate 处理首次进入，后续只观察 id。回调失效时中止旧请求，同时阻止已完成的旧任务回写。

```vue
<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const title = ref('')
watch(() => route.params.id, async (id, _, onCleanup) => {
  const controller = new AbortController()
  onCleanup(() => controller.abort())
  title.value = '加载中'
  try {
    const response = await fetch('/api/rooms/' + encodeURIComponent(id),
      { signal: controller.signal })
    if (!response.ok) throw new Error(String(response.status))
    const room = await response.json()
    if (!controller.signal.aborted) title.value = room.title
  } catch {
    if (!controller.signal.aborted) title.value = '读取失败'
  }
}, { immediate: true })
</script>

<template><h1>{{ title }}</h1></template>
```

**自测**　让会话 7 比 8 晚到，界面最终应显示 8。只改变查询串时，上面的监听器不会因 id 改变而触发。若查询串决定筛选条件，需把相关字段也纳入观察范围。

参考 [动态路由匹配](https://router.vuejs.org/guide/essentials/dynamic-matching.html) 与[组件生命周期](basic.md)。

## reference

- [官方路由](https://router.vuejs.org/zh) 👉🏻 [🐙](https://github.com/vuejs/router)
    > 🚦 The official router for Vue.js
