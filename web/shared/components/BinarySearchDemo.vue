<script setup>
import { computed, ref } from "vue"

const numbers = [1, 3, 5, 7]
const target = ref(4)
const halfOpen = ref(false)
const cursor = ref(0)

// Keep the full trace so stepping back always restores the same interval.
const trace = computed(() => {
  const steps = []
  let left = 0
  let right = halfOpen.value ? numbers.length : numbers.length - 1
  let found = -1
  while (halfOpen.value ? left < right : left <= right) {
    const mid = Math.floor((left + right) / 2)
    const value = numbers[mid]
    steps.push({ left, right, mid, value })
    if (value === target.value) {
      found = mid
      break
    }
    if (value < target.value) left = mid + 1
    else right = halfOpen.value ? mid : mid - 1
  }
  return { steps, found, insert: found === -1 ? left : found }
})

const step = computed(() => trace.value.steps[cursor.value])
function choose(value, mode) {
  target.value = value
  halfOpen.value = mode
  cursor.value = 0
}
function inRange(i) {
  if (!step.value) return i === trace.value.found
  const { left, right } = step.value
  return i >= left && (halfOpen.value ? i < right : i <= right)
}
</script>

<template>
  <section class="binary-demo" aria-label="分步演示二分查找">
    <div class="control-row" role="group" aria-label="选择查找目标">
      <strong>目标值</strong>
      <button v-for="n in [0, 4, 5, 9]" :key="n" type="button"
        :aria-pressed="n === target" @click="choose(n, halfOpen)">{{ n }}</button>
    </div>
    <div class="control-row" role="group" aria-label="选择区间约定">
      <strong>区间</strong>
      <button type="button" :aria-pressed="!halfOpen" @click="choose(target, false)">双闭 [L, R]</button>
      <button type="button" :aria-pressed="halfOpen" @click="choose(target, true)">左闭右开 [L, R)</button>
    </div>
    <div class="array">
      <div v-for="(n, i) in numbers" :key="n" class="cell"
        :class="{ excluded: !inRange(i), active: step ? step.mid === i : trace.found === i }">
        <small>下标 {{ i }}</small>
        <b>{{ n }}</b>
        <small v-if="step">{{ step.mid === i ? '中点' : inRange(i) ? '候选' : '排除' }}</small>
        <small v-else>{{ trace.found === i ? '命中' : '排除' }}</small>
      </div>
    </div>
    <div class="explanation" aria-live="polite" aria-atomic="true">
      <template v-if="step">
        <strong>第 {{ cursor + 1 }} 轮 · [{{ step.left }}, {{ step.right }}{{ halfOpen ? ')' : ']' }}</strong>
        <div v-if="step.value === target">中点值 {{ step.value }} 等于目标，命中下标 {{ step.mid }}。</div>
        <div v-else-if="step.value < target">中点值 {{ step.value }} 小于 {{ target }}，左端移到 {{ step.mid + 1 }}。</div>
        <div v-else>中点值 {{ step.value }} 大于 {{ target }}，右端移到 {{ halfOpen ? step.mid : step.mid - 1 }}。</div>
      </template>
      <template v-else>
        <strong>{{ trace.found === -1 ? '区间已空，未命中' : '找到目标' }} · 比较 {{ cursor }} 次</strong>
        <div>第 704 题返回 {{ trace.found }}，第 35 题返回 {{ trace.insert }}。</div>
      </template>
    </div>
    <div class="control-row">
      <button type="button" :disabled="cursor === 0" @click="cursor--">上一步</button>
      <button type="button" class="next" :disabled="!step" @click="cursor++">下一步</button>
      <button type="button" :disabled="cursor === 0" @click="cursor = 0">重演</button>
    </div>
  </section>
</template>

<style scoped>
.binary-demo {
  --accent: #106554;
  border: 1px solid #81968f80;
  border-radius: 14px;
  padding: clamp(12px, 3vw, 24px);
  margin-block: 1.25rem;
  font-variant-numeric: tabular-nums;
}
.control-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: .45rem;
}
.control-row + .control-row { margin-top: .6rem; }
.control-row strong { min-width: 3.4em; font-size: .92rem; }
button {
  min-width: 2.5rem;
  min-height: 2.5rem;
  border: 1px solid #81968faa;
  border-radius: 8px;
  padding: .35rem .7rem;
  color: inherit;
  background: transparent;
  font: inherit;
  font-size: .92rem;
  cursor: pointer;
}
button:disabled { cursor: default; opacity: .5; }
button:hover:enabled { box-shadow: inset 0 0 0 1px currentColor; }
button:focus-visible { outline: 3px solid #df9524; outline-offset: 2px; }
button[aria-pressed="true"], .next, .cell.active {
  background: var(--accent);
  color: white;
  border-color: var(--accent);
}
.array {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: .45rem;
  margin-block: 1.2rem;
}
.cell {
  display: grid;
  gap: .2rem;
  text-align: center;
  border: 1px solid #81968f99;
  border-radius: 10px;
  padding: .6rem 0;
  background: #27917e14;
}
.cell.excluded { background: transparent; border-style: dashed; }
.cell.excluded b { text-decoration: line-through; }
.cell b { font-size: 1.55rem; }
.cell small { font-size: .78rem; }
.explanation { margin-bottom: 1rem; line-height: 1.7; }
</style>
