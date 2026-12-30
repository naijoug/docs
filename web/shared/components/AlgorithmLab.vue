<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { windows } from "./learning";
import { getDocsRuntime, resolveDocUrl, type DocsRuntime } from "./runtime";

const props = defineProps<{ runtime?: DocsRuntime }>();
const rt = computed(() => props.runtime ?? getDocsRuntime());
const url = (path: string) => resolveDocUrl(path, rt.value);

const raw = ref("4, 2, 2, 5, 1, 3, 6, 2");
const k = ref(3);
const step = ref(2);
const mode = ref("max");

const data = computed(() =>
  raw.value
    .trim()
    .split(/[，,\s]+/)
    .filter(Boolean)
    .map(Number),
);
const valid = computed(
  () =>
    data.value.length > 0 &&
    data.value.length <= 16 &&
    data.value.every((x) => Number.isInteger(x) && Math.abs(x) <= 99) &&
    Number.isInteger(k.value) &&
    k.value >= 1 &&
    k.value <= data.value.length,
);
const frames = computed(() => (valid.value ? windows(data.value, k.value) : []));
const frame = computed(() => frames.value[step.value]);
const left = computed(() => Math.max(0, step.value - k.value + 1));
const prefix = computed(() => {
  const a = [0];
  if (valid.value) for (const x of data.value) a.push(a[a.length - 1] + x);
  return a;
});
const sum = computed(() => prefix.value[step.value + 1] - prefix.value[left.value]);

watch([raw, k], () => (step.value = 0));
</script>

<template>
  <section class="lab not-content" aria-label="数组算法实验">
    <div class="lab-top">
      <div class="mode-toggle" role="group" aria-label="切换算法">
        <button type="button" class="mode-btn" :aria-pressed="mode === 'max'" @click="mode = 'max'">
          单调队列
        </button>
        <button type="button" class="mode-btn" :aria-pressed="mode === 'sum'" @click="mode = 'sum'">
          前缀和
        </button>
      </div>
      <a class="lab-link" :href="url('/programmer/core/algorithm/0x02.search.html')">
        <span>二分查找演示</span>
        <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M5 11 11 5M6.5 5H11v4.5" />
        </svg>
      </a>
    </div>

    <div class="input-row">
      <label class="field field-array">
        <span class="field-label">数组元素</span>
        <input v-model="raw" aria-label="输入数组" maxlength="120" />
      </label>
      <label class="field field-k">
        <span class="field-label">窗口 k</span>
        <input
          v-model.number="k"
          type="number"
          min="1"
          :max="Math.max(1, data.length)"
          aria-label="窗口大小"
        />
      </label>
    </div>

    <p v-if="!valid" class="lab-alert" role="alert">
      请输入 1 至 16 个整数（每项在 −99 到 99 之间），且窗口 k 为 1 到数组长度之间的整数。
    </p>

    <template v-if="frame">
      <div class="cells" role="list" aria-label="数组窗口可视化">
        <div
          v-for="(n, i) in data"
          :key="i"
          role="listitem"
          class="cell"
          :class="{ inside: i >= left && i <= step, active: i === step }"
        >
          <span class="cell-idx">{{ i }}</span>
          <strong class="cell-val">{{ n }}</strong>
          <span class="cell-tag">{{ i === step ? "当前" : i >= left && i <= step ? "窗内" : "" }}</span>
        </div>
      </div>

      <div class="explain" aria-live="polite">
        <div class="explain-head">
          <strong>第 {{ step + 1 }} 步 · 读入 {{ data[step] }}</strong>
          <span class="step-pill">区间 [{{ left }}, {{ step + 1 }})</span>
        </div>
        <div v-if="mode === 'max'" class="explain-grid">
          <div class="explain-row">
            <span class="explain-key">移除下标</span>
            <span class="explain-val">{{ frame.dropped.join("、") || "无" }}</span>
          </div>
          <div class="explain-row">
            <span class="explain-key">候选队列</span>
            <span class="explain-val">{{
              frame.queue.map((i) => i + " → " + data[i]).join("　")
            }}</span>
          </div>
          <div class="explain-row">
            <span class="explain-key">已输出</span>
            <span class="explain-val">{{ frame.output.join("、") || "窗口尚未填满" }}</span>
          </div>
        </div>
        <div v-else class="explain-grid">
          <div class="explain-row">
            <span class="explain-key">累积和</span>
            <span class="explain-val">{{ prefix.slice(0, step + 2).join("、") }}</span>
          </div>
          <div class="explain-row">
            <span class="explain-key">区间计算</span>
            <span class="explain-val"
              >{{ prefix[step + 1] }} − ({{ prefix[left] }}) = <strong>{{ sum }}</strong></span
            >
          </div>
          <p class="explain-note">
            {{ step + 1 < k ? "当前是未满窗口的部分和。" : "相减时，左端之前的贡献被抵消。" }}
          </p>
        </div>
      </div>

      <div class="lab-controls">
        <div class="ctrl-group">
          <button type="button" class="lab-btn" :disabled="step === 0" @click="step = 0">
            从头开始
          </button>
          <button type="button" class="lab-btn" :disabled="step === 0" @click="step--">
            上一步
          </button>
          <button
            type="button"
            class="lab-btn is-primary"
            :disabled="step === data.length - 1"
            @click="step++"
          >
            下一步
          </button>
        </div>
        <span class="counter-pill">{{ step + 1 }} / {{ data.length }}</span>
      </div>

      <details class="code-details">
        <summary class="code-summary">
          <span>查看本轮计算代码</span>
          <svg class="code-chevron" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m4 6 4 4 4-4" />
          </svg>
        </summary>
        <div class="code-body">
          <pre v-if="mode === 'max'"><code>const values = {{ JSON.stringify(data) }}
const k = {{ k }}
const q = [], output = []
values.forEach((x, i) => {
  while (q.length &amp;&amp; q[0] &lt;= i - k) q.shift()
  while (q.length &amp;&amp; values[q.at(-1)] &lt;= x) q.pop()
  q.push(i)
  if (i + 1 >= k) output.push(values[q[0]])
})
console.log(output)</code></pre>
          <pre v-else><code>const values = {{ JSON.stringify(data) }}
const p = [0]
for (const x of values) p.push(p.at(-1) + x)
console.log(p[{{ step + 1 }}] - p[{{ left }}])</code></pre>
          <p class="code-note">
            演示用短数组保存每一步；处理长序列时使用双端队列，避免数组头部移除造成的搬移。
          </p>
        </div>
      </details>
    </template>
  </section>
</template>

<style scoped>
.lab {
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
  --nj-solid-bg: var(--nj-btn-primary-bg, #0f766e);
  --nj-solid-hover: var(--nj-btn-primary-hover, #115e59);
  --nj-solid-fg: var(--nj-btn-primary-fg, #ffffff);
  --nj-warn: var(--nj-amber, #b45309);

  display: flex;
  flex-direction: column;
  gap: 1rem;
  font-size: 0.94rem;
  line-height: 1.5;
  margin-block: 0.5rem;
}

.lab,
.lab *,
.lab *::before,
.lab *::after {
  box-sizing: border-box;
}

.lab p,
.lab pre,
.lab details,
.lab summary,
.lab button,
.lab input {
  margin: 0;
}

.lab-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.mode-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem;
  border-radius: 10px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface-2);
}

.mode-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.05rem;
  padding: 0.34rem 0.9rem;
  font: inherit;
  font-size: 0.88rem;
  font-weight: 600;
  line-height: 1.2;
  border-radius: 7px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--nj-muted);
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease;
}

.mode-btn:hover {
  color: inherit;
}

.mode-btn[aria-pressed="true"] {
  background: var(--nj-surface);
  border-color: color-mix(in srgb, var(--nj-accent) 36%, var(--nj-border));
  color: var(--nj-accent-hi);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12);
}

.lab-link {
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  min-height: 2.2rem;
  padding: 0.36rem 0.78rem;
  border-radius: 8px;
  border: 1px solid var(--nj-border-strong);
  background: var(--nj-surface-2);
  font-size: 0.84rem;
  font-weight: 600;
  color: inherit;
  text-decoration: none;
  transition:
    border-color 0.15s ease,
    color 0.15s ease;
}

.lab-link:hover {
  border-color: var(--nj-accent);
  color: var(--nj-accent-hi);
}

.input-row {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}

.field-array {
  flex: 1 1 200px;
}

.field-k {
  flex: 0 0 6.5rem;
}

.field-label {
  font-size: 0.8rem;
  font-weight: 650;
  color: var(--nj-muted);
}

.field input {
  width: 100%;
  height: 2.45rem;
  padding: 0.45rem 0.8rem;
  border-radius: 10px;
  border: 1px solid var(--nj-border-strong);
  background: var(--nj-surface-2);
  color: inherit;
  font: inherit;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.9rem;
}

.field input:focus {
  outline: none;
  border-color: var(--nj-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--nj-accent) 18%, transparent);
}

.lab-alert {
  padding: 0.72rem 0.95rem;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, var(--nj-warn) 45%, transparent);
  background: color-mix(in srgb, var(--nj-warn) 11%, transparent);
  color: var(--nj-warn);
  font-size: 0.88rem;
}

.cells {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(3rem, 1fr));
  gap: 0.45rem;
}

.cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 0.55rem 0.25rem 0.45rem;
  border-radius: 11px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface-2);
  font-variant-numeric: tabular-nums;
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease,
    box-shadow 0.18s ease;
}

.cell-idx {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.72rem;
  color: var(--nj-muted);
}

.cell-val {
  font-size: 1.18rem;
  font-weight: 700;
  line-height: 1.25;
}

.cell-tag {
  font-size: 0.68rem;
  font-weight: 650;
  min-height: 0.95rem;
  color: var(--nj-muted);
}

.cell.inside {
  background: color-mix(in srgb, var(--nj-accent) 12%, var(--nj-surface-2));
  border-color: color-mix(in srgb, var(--nj-accent) 42%, var(--nj-border));
}

.cell.inside .cell-val,
.cell.inside .cell-tag {
  color: var(--nj-accent-hi);
}

.cell.active {
  border-color: var(--nj-accent);
  box-shadow:
    0 0 0 2px color-mix(in srgb, var(--nj-accent) 30%, transparent),
    0 6px 14px -8px color-mix(in srgb, var(--nj-accent) 55%, transparent);
}

.explain {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  padding: 1rem 1.15rem;
  border-radius: 12px;
  border: 1px solid color-mix(in srgb, var(--nj-accent) 26%, var(--nj-border));
  border-inline-start: 3px solid var(--nj-accent);
  background: color-mix(in srgb, var(--nj-accent) 5%, var(--nj-surface-2));
}

.explain-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.step-pill,
.counter-pill {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.78rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  padding: 0.18rem 0.55rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--nj-accent) 13%, transparent);
  color: var(--nj-accent-hi);
}

.explain-grid {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.9rem;
}

.explain-row {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
}

.explain-key {
  flex: 0 0 4.5rem;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--nj-muted);
}

.explain-val {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.88rem;
  overflow-wrap: anywhere;
}

.explain-note {
  font-size: 0.85rem;
  color: var(--nj-muted);
  margin-top: 0.15rem !important;
}

.lab-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.ctrl-group {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.lab-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.3rem;
  padding: 0.42rem 0.9rem;
  border-radius: 9px;
  border: 1px solid var(--nj-border-strong);
  background: var(--nj-surface-2);
  color: inherit;
  font: inherit;
  font-size: 0.88rem;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease;
}

.lab-btn:hover:not(:disabled) {
  border-color: var(--nj-accent);
  color: var(--nj-accent-hi);
}

.lab-btn.is-primary {
  background: var(--nj-solid-bg);
  border-color: var(--nj-solid-bg);
  color: var(--nj-solid-fg);
}

.lab-btn.is-primary:hover:not(:disabled) {
  background: var(--nj-solid-hover);
  border-color: var(--nj-solid-hover);
  color: var(--nj-solid-fg);
}

.lab-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.lab-btn:focus-visible,
.mode-btn:focus-visible {
  outline: 2px solid var(--nj-accent);
  outline-offset: 2px;
}

.code-details {
  border-radius: 12px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface-2);
  overflow: hidden;
}

.code-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.72rem 1rem;
  font-size: 0.88rem;
  font-weight: 650;
  cursor: pointer;
  list-style: none;
}

.code-summary::-webkit-details-marker,
.code-summary::marker {
  display: none;
}

.code-chevron {
  color: var(--nj-muted);
  transition: transform 0.18s ease;
}

.code-details[open] .code-chevron {
  transform: rotate(180deg);
}

.code-body {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  padding: 0 1rem 1rem;
}

.code-body pre {
  overflow: auto;
  padding: 0.85rem 1rem;
  border-radius: 9px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface);
  font-size: 0.82rem;
  line-height: 1.55;
}

.code-note {
  font-size: 0.82rem;
  color: var(--nj-muted);
}

@media (max-width: 520px) {
  .field-k {
    flex: 1 1 5rem;
  }
}
</style>
