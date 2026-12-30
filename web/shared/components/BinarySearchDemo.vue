<script setup>
import { computed, ref } from "vue";

const numbers = [1, 3, 5, 7];
const target = ref(4);
const halfOpen = ref(false);
const cursor = ref(0);

// Keep the full trace so stepping back always restores the same interval.
const trace = computed(() => {
  const steps = [];
  let left = 0;
  let right = halfOpen.value ? numbers.length : numbers.length - 1;
  let found = -1;
  while (halfOpen.value ? left < right : left <= right) {
    const mid = Math.floor((left + right) / 2);
    const value = numbers[mid];
    steps.push({ left, right, mid, value });
    if (value === target.value) {
      found = mid;
      break;
    }
    if (value < target.value) left = mid + 1;
    else right = halfOpen.value ? mid : mid - 1;
  }
  return { steps, found, insert: found === -1 ? left : found };
});

const step = computed(() => trace.value.steps[cursor.value]);
function choose(value, mode) {
  target.value = value;
  halfOpen.value = mode;
  cursor.value = 0;
}
function inRange(i) {
  if (!step.value) return i === trace.value.found;
  const { left, right } = step.value;
  return i >= left && (halfOpen.value ? i < right : i <= right);
}
</script>

<template>
  <section class="binary-demo not-content" aria-label="分步演示二分查找">
    <div class="control-stack">
      <div class="control-row" role="group" aria-label="选择查找目标">
        <span class="row-label">目标值</span>
        <div class="btn-group">
          <button
            v-for="n in [0, 4, 5, 9]"
            :key="n"
            type="button"
            class="bd-btn"
            :aria-pressed="n === target"
            @click="choose(n, halfOpen)"
          >
            {{ n }}
          </button>
        </div>
      </div>
      <div class="control-row" role="group" aria-label="选择区间约定">
        <span class="row-label">区间</span>
        <div class="btn-group">
          <button
            type="button"
            class="bd-btn"
            :aria-pressed="!halfOpen"
            @click="choose(target, false)"
          >
            双闭 [L, R]
          </button>
          <button
            type="button"
            class="bd-btn"
            :aria-pressed="halfOpen"
            @click="choose(target, true)"
          >
            左闭右开 [L, R)
          </button>
        </div>
      </div>
    </div>

    <div class="array" role="list" aria-label="有序数组">
      <div
        v-for="(n, i) in numbers"
        :key="n"
        role="listitem"
        class="cell"
        :class="{ excluded: !inRange(i), active: step ? step.mid === i : trace.found === i }"
      >
        <small class="cell-idx">下标 {{ i }}</small>
        <b class="cell-val">{{ n }}</b>
        <span v-if="step" class="cell-status">
          {{ step.mid === i ? "中点" : inRange(i) ? "候选" : "排除" }}
        </span>
        <span v-else class="cell-status">{{ trace.found === i ? "命中" : "排除" }}</span>
      </div>
    </div>

    <div class="explanation" aria-live="polite" aria-atomic="true">
      <template v-if="step">
        <strong class="exp-title">
          第 {{ cursor + 1 }} 轮 · [{{ step.left }}, {{ step.right }}{{ halfOpen ? ")" : "]" }}
        </strong>
        <p v-if="step.value === target" class="exp-text">
          中点值 {{ step.value }} 等于目标，命中下标 {{ step.mid }}。
        </p>
        <p v-else-if="step.value < target" class="exp-text">
          中点值 {{ step.value }} 小于 {{ target }}，左端移到 {{ step.mid + 1 }}。
        </p>
        <p v-else class="exp-text">
          中点值 {{ step.value }} 大于 {{ target }}，右端移到 {{ halfOpen ? step.mid : step.mid - 1 }}。
        </p>
      </template>
      <template v-else>
        <strong class="exp-title">
          {{ trace.found === -1 ? "区间已空，未命中" : "找到目标" }} · 比较 {{ cursor }} 次
        </strong>
        <p class="exp-text">第 704 题返回 {{ trace.found }}，第 35 题返回 {{ trace.insert }}。</p>
      </template>
    </div>

    <div class="nav-row">
      <button type="button" class="bd-btn" :disabled="cursor === 0" @click="cursor--">
        上一步
      </button>
      <button type="button" class="bd-btn is-primary" :disabled="!step" @click="cursor++">
        下一步
      </button>
      <button type="button" class="bd-btn" :disabled="cursor === 0" @click="cursor = 0">
        重演
      </button>
    </div>
  </section>
</template>

<style scoped>
.binary-demo {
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
  --nj-solid-bg: var(--nj-btn-primary-bg, #0f766e);
  --nj-solid-hover: var(--nj-btn-primary-hover, #115e59);
  --nj-solid-fg: var(--nj-btn-primary-fg, #ffffff);

  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  border: 1px solid var(--nj-border);
  border-radius: 16px;
  padding: clamp(1rem, 2.8vw, 1.5rem);
  margin-block: 1.25rem;
  background: var(--nj-surface);
  font-variant-numeric: tabular-nums;
}

.binary-demo,
.binary-demo *,
.binary-demo *::before,
.binary-demo *::after {
  box-sizing: border-box;
}

.binary-demo p,
.binary-demo button,
.binary-demo small {
  margin: 0;
}

.control-stack {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.control-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
}

.row-label {
  min-width: 3.4em;
  font-size: 0.86rem;
  font-weight: 650;
  color: var(--nj-muted);
}

.btn-group,
.nav-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.bd-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.6rem;
  height: 2.3rem;
  padding: 0 0.85rem;
  border: 1px solid var(--nj-border-strong);
  border-radius: 9px;
  background: var(--nj-surface-2);
  color: inherit;
  font: inherit;
  font-size: 0.88rem;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease,
    color 0.15s ease;
}

.bd-btn:hover:enabled {
  border-color: var(--nj-accent);
  color: var(--nj-accent-hi);
}

.bd-btn:disabled {
  cursor: not-allowed;
  opacity: 0.42;
}

.bd-btn:focus-visible {
  outline: 2px solid var(--nj-accent);
  outline-offset: 2px;
}

.bd-btn[aria-pressed="true"],
.bd-btn.is-primary {
  background: var(--nj-solid-bg);
  color: var(--nj-solid-fg);
  border-color: var(--nj-solid-bg);
}

.bd-btn.is-primary:hover:enabled {
  background: var(--nj-solid-hover);
  border-color: var(--nj-solid-hover);
  color: var(--nj-solid-fg);
}

.array {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.55rem;
}

.cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  text-align: center;
  border: 1px solid color-mix(in srgb, var(--nj-accent) 36%, var(--nj-border));
  border-radius: 12px;
  padding: 0.72rem 0.35rem;
  background: color-mix(in srgb, var(--nj-accent) 10%, var(--nj-surface-2));
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease,
    opacity 0.18s ease;
}

.cell-idx {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.74rem;
  color: var(--nj-muted);
}

.cell-val {
  font-size: 1.55rem;
  line-height: 1.2;
}

.cell-status {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--nj-accent-hi);
}

.cell.excluded {
  background: var(--nj-surface-2);
  border-color: var(--nj-border);
  border-style: dashed;
  opacity: 0.55;
}

.cell.excluded .cell-val {
  text-decoration: line-through;
}

.cell.excluded .cell-status {
  color: var(--nj-muted);
}

.cell.active {
  background: var(--nj-solid-bg);
  color: var(--nj-solid-fg);
  border-color: var(--nj-accent);
  border-style: solid;
  opacity: 1;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--nj-accent) 24%, transparent);
}

.cell.active .cell-idx,
.cell.active .cell-status {
  color: color-mix(in srgb, var(--nj-solid-fg) 88%, transparent);
}

.explanation {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 0.9rem 1.05rem;
  border-radius: 11px;
  border: 1px solid color-mix(in srgb, var(--nj-accent) 26%, var(--nj-border));
  border-inline-start: 3px solid var(--nj-accent);
  background: color-mix(in srgb, var(--nj-accent) 5%, var(--nj-surface-2));
  line-height: 1.6;
}

.exp-title {
  font-size: 0.94rem;
}

.exp-text {
  font-size: 0.9rem;
  color: var(--nj-muted);
}
</style>
