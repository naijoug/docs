<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { getDocsRuntime, type DocsRuntime } from "./runtime";
import { useProgress } from "./study";

const props = defineProps<{ runtime?: DocsRuntime }>();
const rt = computed(() => props.runtime ?? getDocsRuntime());
const questions = computed(() => rt.value.practice);

const { records, saved, now, mark } = useProgress("problems");
const batch = ref(0);
const query = ref("");
const method = ref("");
const level = ref("");
const mode = ref("全部");
const page = ref(0);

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

function levelClass(lvl: string) {
  if (lvl === "简单") return "is-easy";
  if (lvl === "中等") return "is-med";
  if (lvl === "困难") return "is-hard";
  return "";
}

function clear() {
  batch.value = 0;
  method.value = level.value = query.value = "";
  mode.value = "全部";
}
</script>

<template>
  <section class="deck not-content" aria-label="刷题训练">
    <div class="deck-modes" role="group" aria-label="练习状态筛选">
      <button
        v-for="(count, name) in counts"
        :key="name"
        type="button"
        class="mode-chip"
        :aria-pressed="mode === name"
        @click="mode = name"
      >
        <span>{{ name }}</span>
        <span class="chip-count">{{ count }}</span>
      </button>
    </div>

    <div class="deck-filters">
      <select v-model="batch" class="deck-control" aria-label="训练批次">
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
        class="deck-control deck-search"
        aria-label="题号或题名"
        placeholder="题号、题名或 LCR 147"
      />
      <select v-model="method" class="deck-control" aria-label="解题方法">
        <option value="">全部方法</option>
        <option v-for="m in methods" :key="m">{{ m }}</option>
      </select>
      <select v-model="level" class="deck-control" aria-label="题目难度">
        <option value="">所有难度</option>
        <option>简单</option>
        <option>中等</option>
        <option>困难</option>
      </select>
      <button type="button" class="deck-btn" @click="clear">清除筛选</button>
    </div>

    <p class="deck-summary" aria-live="polite">
      当前 <strong>{{ rows.length }}</strong> 题 · 标错后 1 天复习，连续掌握后间隔 3、7、14、30 天。
    </p>
    <p v-if="!saved" class="deck-alert" role="alert">
      浏览器存储不可用，本次记录可能只在当前页面保留。
    </p>

    <div v-if="visible.length" class="deck-list">
      <article v-for="q in visible" :key="q.id" class="q-row">
        <div class="q-info">
          <div class="q-title-line">
            <span class="q-id">{{ q.id }}</span>
            <strong class="q-title">{{ q.title }}</strong>
            <span class="lvl-pill" :class="levelClass(q.level)">{{ q.level }}</span>
          </div>
          <div class="q-meta">
            <span>{{ q.method }}</span>
            <template v-if="records[q.id]">
              <span class="meta-dot">·</span>
              <span
                class="status-tag"
                :class="records[q.id].rating === 'done' ? 'is-done' : 'is-retry'"
              >
                {{ records[q.id].rating === "done" ? "已掌握" : "待重练" }}
              </span>
              <span class="meta-dot">·</span>
              <span>复习 {{ new Date(records[q.id].due).toLocaleDateString("zh-CN") }}</span>
            </template>
          </div>
        </div>
        <div class="q-actions">
          <a class="deck-btn is-link" :href="q.original" target="_blank" rel="noopener noreferrer">
            原题 ↗
          </a>
          <a class="deck-btn is-link" :href="q.url" target="_blank" rel="noopener">题解</a>
          <button
            type="button"
            class="deck-btn is-retry"
            :aria-pressed="records[q.id]?.rating === 'retry'"
            @click="mark(q.id, 'retry')"
          >
            标错
          </button>
          <button
            type="button"
            class="deck-btn is-done"
            :aria-pressed="records[q.id]?.rating === 'done'"
            @click="mark(q.id, 'done')"
          >
            掌握
          </button>
          <button v-if="records[q.id]" type="button" class="deck-btn is-ghost" @click="mark(q.id, null)">
            清除
          </button>
        </div>
      </article>
    </div>
    <div v-else class="deck-empty">没有符合条件的题目，试试清除筛选或换个题组。</div>

    <div v-if="rows.length" class="deck-pages">
      <button type="button" class="deck-btn" :disabled="page === 0" @click="page--">上一页</button>
      <span class="page-indicator">{{ page + 1 }} / {{ last + 1 }}</span>
      <button type="button" class="deck-btn" :disabled="page === last" @click="page++">
        下一页
      </button>
    </div>
  </section>
</template>

<style scoped>
.deck {
  --nj-accent: var(--sl-color-accent, var(--vp-c-brand-1, var(--vp-c-accent, #14b8a6)));
  --nj-accent-hi: var(--sl-color-accent-high, var(--vp-c-brand-1, var(--vp-c-accent, #0f766e)));
  --nj-surface: var(--sl-color-bg-nav, var(--vp-c-bg-soft, var(--vp-c-bg-alt, #111827)));
  --nj-surface-2: var(--sl-color-bg, var(--vp-c-bg, #0b0e17));
  --nj-border: var(
    --sl-color-hairline,
    var(--vp-c-divider, color-mix(in srgb, currentColor 14%, transparent))
  );
  --nj-border-strong: color-mix(in srgb, currentColor 24%, transparent);
  --nj-muted: var(--sl-color-gray-3, var(--vp-c-text-2, color-mix(in srgb, currentColor 66%, transparent)));
  --nj-ok: var(--nj-done, #047857);
  --nj-warn: var(--nj-amber, #b45309);
  --nj-err: var(--nj-danger, #be123c);

  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  padding: 1.25rem;
  margin-block: 1.2rem;
  border-radius: 16px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface);
  font-size: 0.92rem;
  line-height: 1.45;
}

.deck,
.deck *,
.deck *::before,
.deck *::after {
  box-sizing: border-box;
}

.deck p,
.deck button,
.deck a,
.deck input,
.deck select {
  margin: 0;
}

.deck-modes {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.mode-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.15rem;
  padding: 0.32rem 0.78rem;
  border-radius: 999px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface-2);
  color: inherit;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease,
    color 0.15s ease;
}

.mode-chip:hover {
  border-color: color-mix(in srgb, var(--nj-accent) 48%, transparent);
  color: var(--nj-accent-hi);
}

.mode-chip[aria-pressed="true"] {
  border-color: var(--nj-accent);
  background: color-mix(in srgb, var(--nj-accent) 14%, transparent);
  color: var(--nj-accent-hi);
}

.chip-count {
  font-size: 0.74rem;
  font-variant-numeric: tabular-nums;
  padding: 0.08rem 0.4rem;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 11%, transparent);
}

.deck-filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.deck-control {
  height: 2.35rem;
  padding: 0.35rem 0.7rem;
  border-radius: 9px;
  border: 1px solid var(--nj-border-strong);
  background: var(--nj-surface-2);
  color: inherit;
  font: inherit;
  font-size: 0.88rem;
  line-height: 1.2;
  max-width: 100%;
}

.deck-control:focus {
  outline: none;
  border-color: var(--nj-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--nj-accent) 18%, transparent);
}

.deck-search {
  flex: 1 1 11rem;
  min-width: 0;
}

option {
  color: CanvasText;
  background: Canvas;
}

.deck-summary {
  font-size: 0.84rem;
  color: var(--nj-muted);
}

.deck-summary strong {
  color: inherit;
  font-variant-numeric: tabular-nums;
}

.deck-alert {
  padding: 0.65rem 0.9rem;
  border-radius: 9px;
  border: 1px solid color-mix(in srgb, var(--nj-warn) 45%, transparent);
  background: color-mix(in srgb, var(--nj-warn) 11%, transparent);
  color: var(--nj-warn);
  font-size: 0.86rem;
}

.deck-list {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.q-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.65rem 1rem;
  padding: 0.82rem 1rem;
  border-radius: 12px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface-2);
}

.q-info {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 0;
  flex: 1 1 15rem;
}

.q-title-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.q-id {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.78rem;
  font-weight: 700;
  padding: 0.12rem 0.45rem;
  border-radius: 6px;
  background: color-mix(in srgb, currentColor 8%, transparent);
  color: var(--nj-muted);
}

.q-title {
  font-size: 0.95rem;
  font-weight: 650;
}

.lvl-pill {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.12rem 0.46rem;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 8%, transparent);
}

.lvl-pill.is-easy {
  background: color-mix(in srgb, var(--nj-ok) 14%, transparent);
  color: var(--nj-ok);
}

.lvl-pill.is-med {
  background: color-mix(in srgb, var(--nj-warn) 14%, transparent);
  color: var(--nj-warn);
}

.lvl-pill.is-hard {
  background: color-mix(in srgb, var(--nj-err) 14%, transparent);
  color: var(--nj-err);
}

.q-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
  font-size: 0.8rem;
  color: var(--nj-muted);
  font-variant-numeric: tabular-nums;
}

.status-tag {
  font-weight: 650;
}

.status-tag.is-done {
  color: var(--nj-ok);
}

.status-tag.is-retry {
  color: var(--nj-warn);
}

.q-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.deck-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 2.15rem;
  padding: 0 0.72rem;
  border-radius: 8px;
  border: 1px solid var(--nj-border-strong);
  background: var(--nj-surface);
  color: inherit;
  font: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  line-height: 1;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease,
    color 0.15s ease;
}

.deck-filters .deck-btn {
  height: 2.35rem;
}

.deck-btn:hover:not(:disabled) {
  border-color: var(--nj-accent);
  color: var(--nj-accent-hi);
}

.deck-btn.is-retry:hover:not(:disabled),
.deck-btn.is-retry[aria-pressed="true"] {
  border-color: var(--nj-warn);
  background: color-mix(in srgb, var(--nj-warn) 14%, transparent);
  color: var(--nj-warn);
}

.deck-btn.is-done:hover:not(:disabled),
.deck-btn.is-done[aria-pressed="true"] {
  border-color: var(--nj-ok);
  background: color-mix(in srgb, var(--nj-ok) 14%, transparent);
  color: var(--nj-ok);
}

.deck-btn.is-ghost {
  border-color: transparent;
  background: transparent;
  color: var(--nj-muted);
}

.deck-btn.is-ghost:hover:not(:disabled) {
  background: color-mix(in srgb, currentColor 7%, transparent);
  color: inherit;
}

.deck-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.deck-btn:focus-visible,
.mode-chip:focus-visible {
  outline: 2px solid var(--nj-accent);
  outline-offset: 2px;
}

.deck-empty {
  padding: 2rem 1rem;
  text-align: center;
  border-radius: 12px;
  border: 1px dashed var(--nj-border-strong);
  font-size: 0.88rem;
  color: var(--nj-muted);
}

.deck-pages {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding-top: 0.35rem;
}

.page-indicator {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--nj-muted);
  font-variant-numeric: tabular-nums;
}
</style>
