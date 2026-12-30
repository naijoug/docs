<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { getDocsRuntime, type DocsRuntime } from "./runtime";
import { useProgress } from "./study";

const props = defineProps<{ runtime?: DocsRuntime }>();
const rt = computed(() => props.runtime ?? getDocsRuntime());
const questions = computed(() => rt.value.practice);

const { records, saved, now, mark } = useProgress("problems");
const batch = ref(0);
const query = ref(""),
  method = ref(""),
  level = ref(""),
  mode = ref("全部"),
  page = ref(0);
const methods = computed(() =>
  [...new Set(questions.value.map((q) => q.method))].sort((a, b) => a.localeCompare(b, "zh")),
);
const due = (id: string) => records.value[id]?.due <= now.value;
const counts = computed(() => ({
  全部: questions.value.length,
  未练: questions.value.filter((q) => !records.value[q.id]).length,
  已掌握: questions.value.filter((q) => records.value[q.id]?.rating === "done").length,
  错题: questions.value.filter((q) => records.value[q.id]?.rating === "retry").length,
  到期: questions.value.filter((q) => due(q.id)).length,
}));
const rows = computed(() =>
  questions.value.filter((q) => {
    const r = records.value[q.id];
    const term = query.value.trim().toLowerCase();
    return (
      (!batch.value || q.batch === batch.value) &&
      (!method.value || method.value === q.method) &&
      (!level.value || level.value === q.level) &&
      (!term ||
        (/^\d+$/.test(term)
          ? String(+term) === q.id
          : (q.id + q.title).toLowerCase().includes(term))) &&
      (mode.value === "全部" ||
        (mode.value === "未练" && !r) ||
        (mode.value === "已掌握" && r?.rating === "done") ||
        (mode.value === "错题" && r?.rating === "retry") ||
        (mode.value === "到期" && due(q.id)))
    );
  }),
);
const size = 12;
const last = computed(() => Math.max(0, Math.ceil(rows.value.length / size) - 1));
watch([batch, method, query, level, mode], () => (page.value = 0));
watch(last, (n) => (page.value = Math.min(page.value, n)));
const visible = computed(() => rows.value.slice(page.value * size, (page.value + 1) * size));
function clear() {
  batch.value = 0;
  method.value = level.value = query.value = "";
  mode.value = "全部";
}
</script>

<template>
  <section class="deck" aria-label="刷题训练">
    <div class="bar">
      <button
        v-for="(count, name) in counts"
        :key="name"
        type="button"
        :aria-pressed="mode === name"
        @click="mode = name"
      >
        {{ name }} {{ count }}
      </button>
    </div>
    <div class="bar">
      <select v-model="batch" aria-label="训练批次">
        <option :value="0">整个题库</option>
        <option
          v-for="(label, i) in [
            '一 · 数组与字符串',
            '二 · 链表与树',
            '三 · 图与连通性',
            '四 · 规划与搜索',
            '进阶与补充',
          ]"
          :key="label"
          :value="i + 1"
        >
          {{ label }}（{{ questions.filter((q) => q.batch === i + 1).length }}）
        </option>
      </select>
      <input
        v-model="query"
        type="search"
        aria-label="题号或题名"
        placeholder="题号、题名或 LCR 147"
      />
      <select v-model="method" aria-label="解题方法">
        <option value="">全部方法</option>
        <option v-for="m in methods" :key="m">{{ m }}</option>
      </select>
      <select v-model="level" aria-label="题目难度">
        <option value="">所有难度</option>
        <option>简单</option>
        <option>中等</option>
        <option>困难</option>
      </select>
      <button type="button" @click="clear">清除筛选</button>
    </div>
    <p aria-live="polite">
      当前 {{ rows.length }} 题 · 标错后 1 天复习，连续掌握后间隔 3、7、14、30 天。
    </p>
    <p v-if="!saved" role="alert">浏览器存储不可用，本次记录可能只在当前页面保留。</p>
    <article v-for="q in visible" :key="q.id">
      <div>
        <strong>{{ q.id }} · {{ q.title }}</strong>
        <small
          >{{ q.level }} · {{ q.method }}
          <template v-if="records[q.id]"
            >· {{ records[q.id].rating === "done" ? "已掌握" : "待重练" }} · 复习
            {{ new Date(records[q.id].due).toLocaleDateString("zh-CN") }}</template
          ></small
        >
      </div>
      <div class="bar">
        <a :href="q.original" target="_blank" rel="noopener noreferrer">原题</a>
        <a :href="q.url" target="_blank" rel="noopener">题解</a>
        <button type="button" @click="mark(q.id, 'retry')">标错</button>
        <button type="button" @click="mark(q.id, 'done')">掌握</button>
        <button v-if="records[q.id]" type="button" @click="mark(q.id, null)">清除记录</button>
      </div>
    </article>
    <p v-if="!rows.length">没有符合条件的题目，试试清除筛选或换个题组。</p>
    <div v-else class="bar pages">
      <button type="button" :disabled="page === 0" @click="page--">上一页</button>
      <span>{{ page + 1 }} / {{ last + 1 }}</span>
      <button type="button" :disabled="page === last" @click="page++">下一页</button>
    </div>
  </section>
</template>

<style scoped>
.deck {
  --accent: var(--sl-color-accent, var(--vp-c-brand-1, var(--vp-c-accent, #15836c)));
  --line: color-mix(in srgb, currentColor 20%, transparent);
  font-size: 0.93rem;
}
.bar,
article {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin: 0.7rem 0;
}
article {
  justify-content: space-between;
  padding: 0.5rem 0;
  border-top: 1px solid var(--line);
}
article .bar {
  margin: 0;
}
input,
select,
button {
  background: transparent;
  color: inherit;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
  padding: 0.5rem 0.65rem;
  font: inherit;
  max-width: 100%;
}
input {
  flex: 1 1 12rem;
  min-width: 0;
}
button,
select {
  cursor: pointer;
}
option {
  color: CanvasText;
  background: Canvas;
}
button:hover,
button[aria-pressed="true"] {
  border-color: var(--accent);
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 9%, transparent);
}
button:disabled {
  opacity: 0.4;
  cursor: default;
}
small {
  display: block;
  opacity: 0.8;
  margin-top: 0.24rem;
}
.pages {
  justify-content: center;
}
</style>
