<script setup lang="ts">
import { ref } from "vue";
import { withBase } from "vuepress/client";
import { answer, type Knowledge } from "./learning";

const input = ref(""),
  asked = ref(""),
  busy = ref(false),
  error = ref(false);
const results = ref<ReturnType<typeof answer>>([]);
const prompts = [
  "撤销分享链接后还能读取吗",
  "缓存击穿怎么处理",
  "什么是虚拟内存",
  "什么是 KV Cache",
];
let index: Knowledge[] | undefined;
async function ask(query: string) {
  if (!query.trim() || busy.value) return;
  input.value = asked.value = query.trim();
  error.value = false;
  busy.value = true;
  try {
    if (!index) {
      if (import.meta.env.DEV) {
        index = (await import("@temp/knowledge.json")).default;
      } else {
        const response = await fetch(withBase("/knowledge.json"), { cache: "no-cache" });
        if (!response.ok) throw new Error("Index unavailable");
        index = (await response.json()) as Knowledge[];
      }
    }
    results.value = answer(index, asked.value);
  } catch {
    error.value = true;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <section aria-label="站内问答">
    <h2>在笔记里找答案</h2>
    <p>
      问题只在浏览器里处理。打开问答后首次提问加载本站索引，按标题与段落匹配原文，不调用外部模型。
    </p>
    <form class="row" @submit.prevent="ask(input)">
      <input
        v-model="input"
        type="search"
        aria-label="输入问题"
        placeholder="输入一个具体问题，例如，缓存击穿怎么处理"
        maxlength="120"
      />
      <button class="solid" :disabled="!input.trim() || busy">查找答案</button>
    </form>
    <div class="row">
      <button v-for="p in prompts" :key="p" @click="ask(p)">{{ p }}</button>
    </div>
    <div aria-live="polite">
      <p v-if="busy">正在查找来源…</p>
      <p v-else-if="error" role="alert">索引加载失败，请刷新后重试。</p>
      <template v-else-if="asked">
        <p v-if="!results.length">没有找到足够相关的原文。试试更具体的术语或题号。</p>
        <div v-for="(hit, i) in results" :key="hit.path" class="reference">
          <small>{{ i === 0 ? "最相关原文" : "补充阅读" }} · {{ i + 1 }}</small>
          <p>{{ hit.text }}</p>
          <a :href="withBase(hit.path) + (hit.anchor ? '#' + encodeURIComponent(hit.anchor) : '')"
            >{{ hit.title }} {{ hit.heading ? " / " + hit.heading : "" }} ↗</a
          >
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.reference {
  border-top: 1px solid var(--edge);
  padding: 1.2rem 0;
}
.reference small {
  color: var(--ink);
  font-weight: 700;
}
.reference p {
  margin: 0.55rem 0;
}
input {
  flex: 1 1 17rem;
  min-width: 0;
}
</style>
