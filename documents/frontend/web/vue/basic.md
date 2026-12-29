---
title: Vue 3 响应式状态与组件生命周期
icon: hashtag

index: true

---

搜索会话时，关键字和原始列表是输入，筛选结果可以由它们计算出来。若再维护第三份可写列表，每次输入或数据变化都要额外同步。

<!-- more -->

## 在单文件组件中推导结果

```vue
<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'

const query = ref('')
const state = reactive({
  rooms: [{ id: 7, title: 'Dart' }, { id: 8, title: 'Swift' }]
})
const visible = computed(() => {
  const q = query.value.trim().toLowerCase()
  return state.rooms.filter(room => room.title.toLowerCase().includes(q))
})
function clear() { query.value = '' }
function handleKey(event) {
  if (event.key === 'Escape') clear()
}
onMounted(() => window.addEventListener('keydown', handleKey))
onUnmounted(() => window.removeEventListener('keydown', handleKey))
</script>

<template>
  <input v-model="query" aria-label="搜索会话">
  <button :disabled="!query" @click="clear">清空</button>
  <p v-if="!visible.length">没有匹配项</p>
  <ul v-else>
    <li v-for="room in visible" :key="room.id">{{ room.title }}</li>
  </ul>
</template>
```

在脚本中通过 `query.value` 读写 ref，模板会自动解包顶层 ref。reactive 通过代理跟踪属性访问。读取 visible 时，computed 记录它使用的响应式依赖，依赖不变时复用已缓存的计算结果。

## 指令与更新时机

| 写法 | 作用 | 调试时看哪里 |
| --- | --- | --- |
| `:disabled` | v-bind 绑定属性 | 空输入时按钮是否禁用 |
| `@click` | v-on 监听事件 | 点击后 query 是否被清空 |
| `v-model` | 文本输入同步状态 | 输入法组合输入与普通输入可能有不同更新时机 |
| `v-if`、`v-for` | 分支与列表 | 同级节点的 key 是否稳定、唯一 |

setup 建立状态和生命周期钩子。挂载后绑定需要浏览器的事件，卸载时用原函数引用解绑。状态更新会被批处理，需要读取更新后的 DOM 时可等待 nextTick。不要在每次更新完成时无条件再次修改同一份状态。

**自测**　输入 `sw` 只剩 Swift，输入 `xyz` 出现空状态，按 Escape 恢复两行。若改成服务端检索，计算属性中直接发请求有什么问题？副作用还要管理取消和过期结果，可用 watch 监听查询变化。继续读 [Vue 响应式基础](https://vuejs.org/guide/essentials/reactivity-fundamentals.html) 与[动态路由](router.md)。

![Vue 组件生命周期](./media/vue-lifecycle.png)
