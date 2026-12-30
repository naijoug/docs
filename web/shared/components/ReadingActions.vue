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
  <aside v-if="isTrackedArticle" class="study-end not-content" aria-label="文章学习记录">
    <div class="se-head">
      <div class="se-title-wrap">
        <strong>读完这一篇</strong>
        <span v-if="entry" class="se-pill" :class="entry.rating === 'done' ? 'is-done' : 'is-retry'">
          {{ entry.rating === "done" ? "已掌握" : "需复习" }}
        </span>
      </div>
      <a class="se-review-link" :href="url('/learn.html?view=review')">我的复习 →</a>
    </div>

    <div v-if="step" class="se-quiz">
      <p class="se-question">{{ step.question }}</p>
      <details class="se-details">
        <summary class="se-summary">
          <span>核对答案</span>
          <svg class="se-chevron" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m4 6 4 4 4-4" />
          </svg>
        </summary>
        <p class="se-answer">{{ step.answer }}</p>
      </details>
    </div>

    <div class="se-actions">
      <button
        type="button"
        class="se-btn is-done"
        :aria-pressed="entry?.rating === 'done'"
        @click="mark(current, 'done')"
      >
        已掌握
      </button>
      <button
        type="button"
        class="se-btn is-retry"
        :aria-pressed="entry?.rating === 'retry'"
        @click="mark(current, 'retry')"
      >
        需复习
      </button>
      <button v-if="entry" type="button" class="se-btn is-ghost" @click="mark(current, null)">
        清除记录
      </button>
      <small class="se-status" role="status">
        {{
          !saved
            ? "浏览器无法保存记录"
            : entry
              ? "下次复习 " + new Date(entry.due).toLocaleDateString("zh-CN")
              : "仅保存在本机浏览器"
        }}
      </small>
    </div>

    <div v-if="step" class="se-links">
      <a v-if="step.before" class="se-chip" :href="url(step.before.path)">
        先修 · {{ step.before.name }}
      </a>
      <a v-if="step.after" class="se-chip" :href="url(step.after.path)">
        下一篇 · {{ step.after.name }}
      </a>
      <a class="se-chip" :href="url('/learn.html?view=map-' + step.track + '-' + step.step)">
        在地图中查看
      </a>
    </div>

    <div v-if="related.length" class="se-links">
      <span class="se-links-label">关联阅读</span>
      <template v-for="a in related" :key="a?.path">
        <a v-if="a" class="se-chip" :href="url(a.path)">{{ a.title }}</a>
      </template>
    </div>
  </aside>
</template>

<style scoped>
.study-end {
  --nj-accent: var(--sl-color-accent, var(--vp-c-brand-1, var(--vp-c-accent, #14b8a6)));
  --nj-accent-hi: var(--sl-color-accent-high, var(--vp-c-brand-1, var(--vp-c-accent, #0f766e)));
  --nj-surface: var(--sl-color-bg-nav, var(--vp-c-bg-soft, var(--vp-c-bg-alt, #111827)));
  --nj-surface-2: var(--sl-color-bg, var(--vp-c-bg, #0b0e17));
  --nj-border: var(
    --sl-color-hairline,
    var(--vp-c-divider, color-mix(in srgb, currentColor 16%, transparent))
  );
  --nj-border-strong: color-mix(in srgb, currentColor 24%, transparent);
  --nj-muted: var(--sl-color-gray-3, var(--vp-c-text-2, color-mix(in srgb, currentColor 66%, transparent)));
  --nj-ok: var(--nj-done, #047857);
  --nj-warn: var(--nj-amber, #b45309);

  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  margin: 2.25rem auto 1rem;
  padding: 1.2rem 1.3rem;
  border: 1px solid var(--nj-border);
  border-radius: 14px;
  background: var(--nj-surface);
  font-size: 0.93rem;
  line-height: 1.5;
}

.study-end,
.study-end *,
.study-end *::before,
.study-end *::after {
  box-sizing: border-box;
}

.study-end p,
.study-end details,
.study-end summary,
.study-end button,
.study-end a,
.study-end small {
  margin: 0;
}

.se-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
}

.se-title-wrap {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.se-pill {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.16rem 0.5rem;
  border-radius: 999px;
}

.se-pill.is-done {
  background: color-mix(in srgb, var(--nj-ok) 14%, transparent);
  color: var(--nj-ok);
}

.se-pill.is-retry {
  background: color-mix(in srgb, var(--nj-warn) 14%, transparent);
  color: var(--nj-warn);
}

.se-review-link {
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--nj-accent-hi);
  text-decoration: none;
}

.se-review-link:hover {
  text-decoration: underline;
}

.se-quiz {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  padding: 0.85rem 1rem;
  border-radius: 10px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface-2);
}

.se-question {
  font-weight: 600;
}

.se-details {
  border-top: 1px dashed var(--nj-border-strong);
  padding-top: 0.55rem;
}

.se-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--nj-accent-hi);
  cursor: pointer;
  list-style: none;
}

.se-summary::-webkit-details-marker,
.se-summary::marker {
  display: none;
}

.se-chevron {
  transition: transform 0.18s ease;
}

.se-details[open] .se-chevron {
  transform: rotate(180deg);
}

.se-answer {
  padding-top: 0.45rem;
  font-size: 0.88rem;
  color: var(--nj-muted);
  line-height: 1.6;
}

.se-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.se-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 2.2rem;
  padding: 0 0.88rem;
  font: inherit;
  font-size: 0.86rem;
  font-weight: 600;
  line-height: 1;
  color: inherit;
  background: var(--nj-surface-2);
  border: 1px solid var(--nj-border-strong);
  border-radius: 8px;
  cursor: pointer;
  white-space: nowrap;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease,
    color 0.15s ease;
}

.se-btn.is-done:hover,
.se-btn.is-done[aria-pressed="true"] {
  border-color: var(--nj-ok);
  background: color-mix(in srgb, var(--nj-ok) 14%, transparent);
  color: var(--nj-ok);
}

.se-btn.is-retry:hover,
.se-btn.is-retry[aria-pressed="true"] {
  border-color: var(--nj-warn);
  background: color-mix(in srgb, var(--nj-warn) 14%, transparent);
  color: var(--nj-warn);
}

.se-btn.is-ghost {
  border-color: transparent;
  background: transparent;
  color: var(--nj-muted);
}

.se-btn.is-ghost:hover {
  background: color-mix(in srgb, currentColor 7%, transparent);
  color: inherit;
}

.se-btn:focus-visible {
  outline: 2px solid var(--nj-accent);
  outline-offset: 2px;
}

.se-status {
  margin-inline-start: auto !important;
  font-size: 0.8rem;
  color: var(--nj-muted);
}

.se-links {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.45rem;
  padding-top: 0.65rem;
  border-top: 1px solid var(--nj-border);
}

.se-links-label {
  font-size: 0.78rem;
  font-weight: 650;
  color: var(--nj-muted);
  margin-inline-end: 0.2rem;
}

.se-chip {
  display: inline-flex;
  align-items: center;
  padding: 0.26rem 0.65rem;
  border-radius: 999px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface-2);
  color: inherit;
  font-size: 0.82rem;
  font-weight: 550;
  text-decoration: none;
  transition:
    border-color 0.15s ease,
    color 0.15s ease;
}

.se-chip:hover {
  border-color: var(--nj-accent);
  color: var(--nj-accent-hi);
}

@media (max-width: 520px) {
  .se-status {
    margin-inline-start: 0 !important;
    width: 100%;
  }
}
</style>
