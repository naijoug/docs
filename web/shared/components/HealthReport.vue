<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { getDocsRuntime, resolveDocUrl, type DocsRuntime } from "./runtime";

const props = defineProps<{ runtime?: DocsRuntime }>();
const rt = computed(() => props.runtime ?? getDocsRuntime());
const report = computed(() => rt.value.health);
const url = (path: string) => resolveDocUrl(path, rt.value);

const names: Record<string, string> = {
  "empty-heading": "空章节",
  "empty-page": "空白文章",
  placeholder: "占位文案",
  "empty-code": "空代码块",
  "missing-answer": "缺少题解",
};
const src = ref(""),
  filter = ref("");
const rules = computed(() =>
  Object.keys(names).concat(
    [...new Set(report.value.issues.map((r) => r.rule))].filter((k) => !(k in names)),
  ),
);
const filtered = computed(() =>
  report.value.issues.filter(
    (item) =>
      (!filter.value || item.rule === filter.value) &&
      [item.path, item.scope, item.title]
        .join(" ")
        .toLowerCase()
        .includes(src.value.toLowerCase().trim()),
  ),
);
const links = ref<{ pages: number; targets: number; errors: number } | null>(null);
onMounted(async () => {
  if (import.meta.env.DEV) return;
  try {
    const response = await fetch(url("/link-health.json"), { cache: "no-store" });
    if (response.ok && response.headers.get("content-type")?.includes("json"))
      links.value = await response.json();
  } catch {
    /* Local source inventory remains usable without the optional build report. */
  }
});
</script>

<template>
  <section>
    <h2>内容健康报告</h2>
    <p>
      当前构建收录 {{ report.pages }} 份 Markdown，{{
        report.issues.length
      }}
      条待复核记录。一个页面可能对应多项，空章节也可能是有意保留的时间线。
    </p>
    <p v-if="links">
      静态链接 · {{ links.pages }} 个页面 / {{ links.targets }} 个目标 / {{ links.errors }} 个错误
    </p>
    <p v-else>当前没有加载静态链接报告，链接状态待核对。</p>
    <div class="row">
      <button type="button" :aria-pressed="!filter" @click="filter = ''">全部</button>
      <button
        v-for="key in rules"
        :key="key"
        type="button"
        :aria-pressed="filter === key"
        @click="filter = key"
      >
        {{ names[key] || key }} {{ report.issues.filter((r) => r.rule === key).length }}
      </button>
    </div>
    <div class="row">
      <input
        v-model="src"
        type="search"
        aria-label="筛选待完善内容"
        placeholder="按标题、路径或章节筛选"
      /><span>共 {{ filtered.length }} 项</span>
    </div>
    <ul>
      <li v-for="(item, i) in filtered" :key="i">
        <a v-if="item.url" :href="url(item.url)">{{ item.title }}</a
        ><span v-else>{{ item.title }}</span> · {{ names[item.rule] || item.rule }} ·
        {{ item.scope }}
        <small>{{ item.path }} · 第 {{ item.line }} 行</small>
      </li>
    </ul>
  </section>
</template>

<style scoped>
ul {
  padding: 0;
}
li {
  border-top: 1px solid var(--edge);
  list-style: none;
  padding: 0.7rem 0;
  overflow-wrap: anywhere;
}
small {
  display: block;
  opacity: 0.8;
}
</style>
