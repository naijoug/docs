<script setup lang="ts">
import { computed } from "vue";
import { canonicalArticleKey } from "../site-meta";
import { lessons } from "./learning";
import { getDocsRuntime, resolveDocUrl, type DocsRuntime } from "./runtime";
import { useProgress } from "./study";

const props = defineProps<{
  currentPath?: string;
  runtime?: DocsRuntime;
}>();

const rt = computed(() => props.runtime ?? getDocsRuntime());
const articles = computed(() => rt.value.reading);
const url = (path: string) => resolveDocUrl(path, rt.value);

const current = computed(() => {
  const raw = props.currentPath || rt.value.getCurrentLogicalPath?.() || "";
  return raw ? canonicalArticleKey(raw, rt.value.base) : "";
});
const isTrackedArticle = computed(() => articles.value.some((a) => a.path === current.value));
const step = computed(() => lessons.find((l) => l.path === current.value));
const related = computed(() =>
  (articles.value.find((a) => a.path === current.value)?.related || [])
    .map((path) => articles.value.find((a) => a.path === path))
    .filter((a) => a && a.path !== step.value?.after?.path),
);
const { records, mark, saved } = useProgress("articles");
const entry = computed(() => records.value[current.value]);
</script>

<template>
  <aside v-if="isTrackedArticle" class="study-end" aria-label="文章学习记录">
    <div>
      <strong>读完这一篇</strong>
      <a :href="url('/learn.html?view=review')">我的复习 →</a>
    </div>
    <p v-if="step">{{ step.question }}</p>
    <details v-if="step">
      <summary>核对答案</summary>
      {{ step.answer }}
    </details>
    <div>
      <button type="button" :aria-pressed="entry?.rating === 'done'" @click="mark(current, 'done')">
        已掌握
      </button>
      <button
        type="button"
        :aria-pressed="entry?.rating === 'retry'"
        @click="mark(current, 'retry')"
      >
        需复习
      </button>
      <button v-if="entry" type="button" @click="mark(current, null)">清除记录</button>
      <small role="status">{{
        !saved
          ? "浏览器无法保存记录"
          : entry
            ? "下次复习 " + new Date(entry.due).toLocaleDateString("zh-CN")
            : "仅保存在本机浏览器"
      }}</small>
    </div>
    <div v-if="step">
      <a v-if="step.before" :href="url(step.before.path)">先修 · {{ step.before.name }}</a>
      <a v-if="step.after" :href="url(step.after.path)">下一篇 · {{ step.after.name }}</a>
      <a :href="url('/learn.html?view=map-' + step.track + '-' + step.step)">在地图中查看</a>
    </div>
    <div v-if="related.length">
      关联阅读
      <template v-for="a in related" :key="a?.path"
        ><a v-if="a" :href="url(a.path)">{{ a.title }}</a></template
      >
    </div>
  </aside>
</template>

<style scoped>
.study-end {
  margin: 2rem auto 1rem;
  padding: 1rem 1.2rem;
  border: 1px solid color-mix(in srgb, currentColor 17%, transparent);
  border-radius: 14px;
  font-size: 0.94rem;
}
.study-end div {
  display: flex;
  align-items: center;
  gap: 0.6rem 1rem;
  flex-wrap: wrap;
  margin: 0.6rem 0;
}
.study-end strong {
  margin-right: auto;
}
.study-end button {
  font: inherit;
  color: inherit;
  background: transparent;
  border: 1px solid currentColor;
  border-radius: 8px;
  padding: 0.4rem 0.8rem;
  cursor: pointer;
}
.study-end button[aria-pressed="true"] {
  color: var(--sl-color-accent, var(--vp-c-brand-1, var(--vp-c-accent, #16886b)));
  font-weight: 700;
}
.study-end summary {
  cursor: pointer;
}
</style>
