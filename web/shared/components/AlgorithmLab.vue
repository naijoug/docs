<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { windows } from "./learning";
import { getDocsRuntime, resolveDocUrl, type DocsRuntime } from "./runtime";

const props = defineProps<{ runtime?: DocsRuntime }>();
const rt = computed(() => props.runtime ?? getDocsRuntime());
const url = (path: string) => resolveDocUrl(path, rt.value);

const raw = ref("4, 2, 2, 5, 1, 3, 6, 2");
const k = ref(3),
  step = ref(2),
  mode = ref("max");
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
  <section class="lab" aria-label="数组算法实验">
    <div class="lab-row">
      <button type="button" :aria-pressed="mode === 'max'" @click="mode = 'max'">单调队列</button>
      <button type="button" :aria-pressed="mode === 'sum'" @click="mode = 'sum'">前缀和</button>
      <a :href="url('/programmer/core/algorithm/0x02.search.html')">二分查找演示 ↗</a>
    </div>
    <div class="lab-row">
      <label class="array">数组<input v-model="raw" aria-label="输入数组" maxlength="120" /></label>
      <label
        >窗口 k<input
          v-model.number="k"
          type="number"
          min="1"
          :max="data.length"
          aria-label="窗口大小"
      /></label>
    </div>
    <p v-if="!valid" role="alert">
      输入 1 至 16 个整数，每项在 −99 到 99 之间。窗口大小为 1 到数组长度之间的整数。
    </p>
    <template v-if="frame">
      <div class="cells">
        <div
          v-for="(n, i) in data"
          :key="i"
          :class="{ inside: i >= left && i <= step, active: i === step }"
        >
          <small>{{ i }}</small
          ><b>{{ n }}</b>
        </div>
      </div>
      <div class="explain" aria-live="polite">
        <strong>第 {{ step + 1 }} 步 · 读入 {{ data[step] }}</strong>
        <template v-if="mode === 'max'">
          <p>移除的下标　{{ frame.dropped.join("、") || "无" }}</p>
          <p>候选队列　{{ frame.queue.map((i) => i + " → " + data[i]).join("　") }}</p>
          <p>已输出　{{ frame.output.join("、") || "窗口尚未填满" }}</p>
        </template>
        <template v-else>
          <p>累积和　{{ prefix.slice(0, step + 2).join("、") }}</p>
          <p>
            区间 [{{ left }}, {{ step + 1 }})　{{ prefix[step + 1] }} − ({{ prefix[left] }}) =
            {{ sum }}
          </p>
          <p>{{ step + 1 < k ? "当前是未满窗口的部分和。" : "相减时，左端之前的贡献被抵消。" }}</p>
        </template>
      </div>
      <div class="lab-row">
        <button type="button" @click="step = 0">从头开始</button>
        <button type="button" :disabled="step === 0" @click="step--">上一步</button>
        <button type="button" :disabled="step === data.length - 1" @click="step++">下一步</button>
        <span>{{ step + 1 }} / {{ data.length }}</span>
      </div>
      <details>
        <summary>查看本轮计算代码</summary>
        <pre v-if="mode === 'max'"><code>const values = {{JSON.stringify(data)}}
const k = {{k}}
const q = [], output = []
values.forEach((x, i) => {
  while (q.length &amp;&amp; q[0] &lt;= i - k) q.shift()
  while (q.length &amp;&amp; values[q.at(-1)] &lt;= x) q.pop()
  q.push(i)
  if (i + 1 >= k) output.push(values[q[0]])
})
console.log(output)</code></pre>
        <pre v-else><code>const values = {{JSON.stringify(data)}}
const p = [0]
for (const x of values) p.push(p.at(-1) + x)
console.log(p[{{step+1}}] - p[{{left}}])</code></pre>
        <p>演示用短数组保存每一步。处理长序列时使用双端队列，避免数组头部移除造成的搬移。</p>
      </details>
    </template>
  </section>
</template>

<style scoped>
.lab {
  --line: color-mix(in srgb, currentColor 20%, transparent);
  --ink: var(--sl-color-accent, var(--vp-c-brand-1, var(--vp-c-accent, #167965)));
  font-size: 0.95rem;
}
.lab-row,
.cells {
  display: flex;
  gap: 0.65rem;
  flex-wrap: wrap;
  align-items: center;
  margin: 1rem 0;
}
.lab button,
.lab input {
  color: inherit;
  font: inherit;
  border: 1px solid var(--line);
  background: transparent;
  border-radius: 8px;
  padding: 0.5rem 0.75rem;
}
.lab button,
.lab summary {
  cursor: pointer;
}
.lab button:disabled {
  opacity: 0.4;
  cursor: default;
}
.lab button[aria-pressed="true"] {
  color: var(--ink);
  border-color: currentColor;
}
.lab input {
  display: block;
  width: 5rem;
  margin-top: 0.3rem;
  box-sizing: border-box;
}
.array {
  flex: 1 1 185px;
  min-width: 0;
}
.array input {
  width: 100%;
}
.cells {
  gap: 0.35rem;
}
.cells div {
  display: grid;
  min-width: 2.65rem;
  gap: 0.4rem;
  text-align: center;
  flex: 1;
}
.cells b {
  padding: 0.85rem 0.3rem;
  border-radius: 9px;
  border: 1px solid var(--line);
  font-size: 1.1rem;
  font-variant-numeric: tabular-nums;
}
.inside b {
  background: color-mix(in srgb, var(--ink) 14%, transparent);
  color: var(--ink);
}
.active b {
  outline: 2px solid var(--ink);
}
.explain {
  padding: 1rem;
  border-left: 3px solid var(--ink);
  background: color-mix(in srgb, var(--ink) 5%, transparent);
}
.explain p {
  margin: 0.25rem 0;
}
.lab pre {
  overflow: auto;
  padding: 0.8rem;
  border: 1px solid var(--line);
  border-radius: 10px;
}
</style>
