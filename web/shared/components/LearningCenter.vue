<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { paths } from "./lessons";
import { lessons } from "./learning";
import { getDocsRuntime, resolveDocUrl, type DocsRuntime } from "./runtime";
import { useProgress } from "./study";
import LocalAnswers from "./LocalAnswers.vue";
import HealthReport from "./HealthReport.vue";
import AlgorithmLab from "./AlgorithmLab.vue";

const props = defineProps<{ runtime?: DocsRuntime }>();
const rt = computed(() => props.runtime ?? getDocsRuntime());
const articles = computed(() => rt.value.reading);
const url = (path: string) => resolveDocUrl(path, rt.value);

const views = [
  ["map", "知识地图"],
  ["review", "我的复习"],
  ["lab", "动手实验"],
  ["ask", "站内问答"],
  ["health", "内容健康"],
];
const { records, saved, now, mark } = useProgress("articles");
const pane = ref("map"),
  track = ref(0),
  step = ref(0),
  revealed = ref(false);
const route = computed(() => paths[track.value]);
const selected = computed(() => route.value.items[step.value]);
const done = (path: string) => records.value[path]?.rating === "done";
const total = computed(() => lessons.filter((l) => done(l.path)).length);
const filter = ref("due");
const marked = computed(() =>
  articles.value
    .filter((a) => records.value[a.path])
    .sort((a, b) => records.value[a.path].due - records.value[b.path].due),
);
const due = computed(() => marked.value.filter((a) => records.value[a.path].due <= now.value));
const review = computed(() =>
  filter.value === "due"
    ? due.value
    : filter.value === "retry"
      ? marked.value.filter((a) => !done(a.path))
      : marked.value,
);
const first = computed(() => lessons.find((item) => !done(item.path)) || lessons[0]);

function readLocation() {
  if (typeof window === "undefined") return;
  const [name, t, s] = (new URLSearchParams(window.location.search).get("view") || "map").split(
    "-",
  );
  pane.value = views.some((v) => v[0] === name) ? name : "map";
  if (name === "map" && paths[Number(t)]?.items[Number(s)]) {
    track.value = Number(t);
    step.value = Number(s);
  }
  revealed.value = false;
}
function go(name: string, t = track.value, s = step.value) {
  const view = name === "map" ? "map-" + t + "-" + s : name;
  if (typeof window !== "undefined") {
    const u = new URL(window.location.href);
    u.searchParams.set("view", view);
    history.replaceState(history.state, "", u);
  }
  readLocation();
  now.value = Date.now();
}
function jump() {
  document.querySelector(".hub .journey")?.scrollIntoView({ block: "center" });
}
function viewRoute(t: number) {
  const next = paths[t].items.findIndex((i) => !done(i.path));
  go("map", t, Math.max(0, next));
  if (typeof window !== "undefined" && window.innerWidth < 721) jump();
}
onMounted(() => {
  readLocation();
  window.addEventListener("popstate", readLocation);
});
onUnmounted(() => window.removeEventListener("popstate", readLocation));
</script>

<template>
  <section class="hub" aria-label="学习中心">
    <header class="status">
      <div>
        <small>路线进度</small><strong>{{ total }} / {{ lessons.length }}</strong>
      </div>
      <div>
        <small>到期文章</small><strong>{{ due.length }}</strong>
      </div>
      <div>
        <small>已记录文章</small><strong>{{ marked.length }}</strong>
      </div>
      <a :href="url('/leetcode/training.html')">刷题训练 ↗</a>
    </header>
    <nav class="row tabs" aria-label="学习工具">
      <button
        v-for="[key, name] of views"
        :key="key"
        type="button"
        :aria-pressed="pane === key"
        @click="go(key)"
      >
        {{ name }}
      </button>
    </nav>
    <p v-if="!saved" role="alert">当前浏览器无法保存记录，请先检查存储权限。</p>
    <template v-if="pane === 'map'">
      <div class="route-head">
        <h2>选择一条路线</h2>
        <button
          type="button"
          @click="
            go('map', first.track, first.step);
            jump();
          "
        >
          {{ total === lessons.length ? "重温起点" : "继续学习" }} →
        </button>
      </div>
      <div class="paths">
        <button
          v-for="(p, i) in paths"
          :key="p.title"
          type="button"
          :aria-pressed="i === track"
          @click="viewRoute(i)"
        >
          <small
            >0{{ i + 1 }}　{{ p.items.filter((it) => done(it.path)).length }} /
            {{ p.items.length }}</small
          >
          <strong>{{ p.title }}</strong>
          <progress
            :value="p.items.filter((it) => done(it.path)).length"
            :max="p.items.length"
            :aria-label="p.title + '进度'"
          />
        </button>
      </div>
      <p>{{ route.goal }}。沿线选择知识点，先回答问题，再核对原文。</p>
      <div class="journey">
        <ol>
          <li v-for="(item, i) in route.items" :key="item.path">
            <button
              type="button"
              :aria-current="step === i ? 'step' : undefined"
              @click="go('map', track, i)"
            >
              <b>{{ done(item.path) ? "✓" : i + 1 }}</b>
              <span>{{ item.name }}</span>
              <small v-if="records[item.path]?.rating === 'retry'">重练</small>
            </button>
          </li>
        </ol>
        <section :key="selected.path" class="quiz">
          <small>{{ step + 1 }} / {{ route.items.length }}　{{ selected.name }}</small>
          <p v-if="step" class="prior">
            先修 ·
            <a :href="url(route.items[step - 1].path)">{{ route.items[step - 1].name }}</a>
          </p>
          <h3>{{ selected.question }}</h3>
          <div class="row">
            <button
              type="button"
              class="solid"
              :aria-expanded="revealed"
              @click="revealed = !revealed"
            >
              {{ revealed ? "收起答案" : "核对答案" }}
            </button>
            <a :href="url(selected.path)">阅读原文 ↗</a>
          </div>
          <div v-if="revealed">
            <p>{{ selected.answer }}</p>
            <div class="row">
              <button
                type="button"
                :aria-pressed="records[selected.path]?.rating === 'retry'"
                @click="mark(selected.path, 'retry')"
              >
                明天再练
              </button>
              <button
                type="button"
                :aria-pressed="done(selected.path)"
                @click="mark(selected.path, 'done')"
              >
                已掌握
              </button>
            </div>
          </div>
          <p v-if="records[selected.path]" role="status">
            下次复习 {{ new Date(records[selected.path].due).toLocaleDateString("zh-CN") }}
          </p>
          <button
            v-if="step + 1 < route.items.length"
            type="button"
            class="next"
            @click="go('map', track, step + 1)"
          >
            下一站 · {{ route.items[step + 1].name }} →
          </button>
          <button v-else type="button" class="next" @click="viewRoute((track + 1) % paths.length)">
            切换到下一条路线 →
          </button>
        </section>
      </div>
    </template>
    <section v-else-if="pane === 'review'">
      <h2>我的复习</h2>
      <p>标记“需复习”后间隔 1 天。连续掌握后间隔 3、7、14、30 天。下方按复习时间排序。</p>
      <div class="row">
        <button
          v-for="[id, name] in [
            ['due', '已到期'],
            ['retry', '需复习'],
            ['all', '全部记录'],
          ]"
          :key="id"
          type="button"
          :aria-pressed="filter === id"
          @click="filter = id"
        >
          {{ name }}
        </button>
      </div>
      <p v-if="!review.length">
        这里暂无记录。可以先在知识地图做一道自测，或在文章末尾记录学习结果。
      </p>
      <div v-for="page in review" :key="page.path" class="review">
        <a :href="url(page.path)">{{ page.title }} ↗</a>
        <small
          >{{ done(page.path) ? "已掌握" : "需复习" }} · {{ records[page.path].attempts }} 次 ·
          {{ new Date(records[page.path].due).toLocaleDateString("zh-CN") }}</small
        >
        <details v-if="lessons.some((x) => x.path === page.path)">
          <summary>{{ lessons.find((x) => x.path === page.path)?.question }}</summary>
          <p>{{ lessons.find((x) => x.path === page.path)?.answer }}</p>
        </details>
        <div class="row">
          <button type="button" @click="mark(page.path, 'retry')">需复习</button>
          <button type="button" @click="mark(page.path, 'done')">已掌握</button>
          <button type="button" @click="mark(page.path, null)">清除记录</button>
        </div>
      </div>
    </section>
    <section v-else-if="pane === 'lab'">
      <h2>窗口如何向右移动？</h2>
      <p>改变一项输入，先猜窗口里的最大值，再逐步运行。下标从 0 开始，描边表示本轮刚读到的元素。</p>
      <AlgorithmLab :runtime="rt" />
      <a :href="url('/leetcode/solutions/window-and-prefix.html')">查看复杂度分析与题解 →</a>
    </section>
    <LocalAnswers v-else-if="pane === 'ask'" :runtime="rt" />
    <HealthReport v-else :runtime="rt" />
    <footer>
      学习记录只保留在当前浏览器，三套渲染版本共用同一份本机进度，清除站点数据后将丢失。<a
        :href="url('/guide.html')"
        >全部目录</a
      >
    </footer>
  </section>
</template>

<style scoped>
.hub {
  --ink: var(--sl-color-accent, var(--vp-c-brand-1, var(--vp-c-accent, #198064)));
  --edge: color-mix(in srgb, currentColor 17%, transparent);
  --wash: color-mix(in srgb, var(--ink) 8%, transparent);
  font-size: 0.97rem;
}
.status,
.row,
.route-head,
.hub :deep(.row) {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin: 0.85rem 0;
}
.status {
  gap: 1.2rem;
  padding: 1.15rem 1.4rem;
  background: var(--wash);
  border-radius: 16px;
}
.status div {
  flex: 1 1 5rem;
}
.status strong,
.paths strong {
  display: block;
}
.status strong {
  font-size: 1.48rem;
  letter-spacing: -0.02em;
}
.route-head {
  justify-content: space-between;
}
.route-head h2 {
  margin: 0;
  border: 0;
}
.hub :deep(button),
.hub :deep(input) {
  font: inherit;
  line-height: 1.4;
  padding: 0.55rem 0.85rem;
  border: 1px solid var(--edge);
  border-radius: 9px;
  background: transparent;
  color: inherit;
}
.hub :deep(button),
.hub summary {
  cursor: pointer;
}
.hub :deep(button:hover),
.hub :deep(button[aria-pressed="true"]),
.journey button[aria-current] {
  background: var(--wash);
  color: var(--ink);
  border-color: currentColor;
}
.hub :deep(.solid),
.tabs button[aria-pressed="true"] {
  background: #146a58;
  color: white;
  border-color: #146a58;
}
.tabs {
  padding-bottom: 0.9rem;
  border-bottom: 1px solid var(--edge);
}
.tabs button {
  font-weight: 600;
  border: 0;
  flex: 1 1 auto;
}
.paths {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.7rem;
}
.hub .paths button {
  padding: 1rem;
  text-align: start;
}
.paths strong {
  padding: 0.35rem 0;
  line-height: 1.45;
}
.paths small {
  font-variant-numeric: tabular-nums;
}
.paths progress {
  width: 100%;
  height: 0.36rem;
  accent-color: var(--ink);
  display: block;
  margin-top: 0.35rem;
}
.journey {
  display: grid;
  grid-template-columns: minmax(12rem, 2fr) 3fr;
  gap: 1rem;
  align-items: start;
}
.journey ol {
  padding: 0;
  margin: 0;
  list-style: none;
}
.journey li {
  position: relative;
  padding-bottom: 0.6rem;
}
.journey li:not(:last-child)::after {
  content: "";
  height: 0.6rem;
  position: absolute;
  left: 1.55rem;
  bottom: 0;
  border-left: 2px solid var(--edge);
}
.journey button {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  text-align: left;
}
.journey b {
  background: var(--wash);
  border-radius: 50%;
  width: 1.6rem;
  text-align: center;
  line-height: 1.6rem;
}
.quiz {
  border: 1px solid var(--edge);
  border-radius: 14px;
  padding: 1.1rem 1.35rem;
  min-width: 0;
}
.quiz h3 {
  font-size: 1.2rem;
  line-height: 1.6;
  margin: 1.3rem 0;
}
.quiz button {
  width: auto;
}
.quiz .prior,
.quiz small {
  font-size: 0.9rem;
}
.quiz .next {
  border: 0;
  padding: 0;
  margin-top: 1.5rem;
  color: var(--ink);
}
.review {
  padding: 1rem 0;
  border-top: 1px solid var(--edge);
}
.review small {
  display: block;
  margin: 0.4rem 0;
}
.hub footer {
  margin-top: 2rem;
  font-size: 0.82rem;
  opacity: 0.85;
}
@media (max-width: 720px) {
  .paths {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .journey {
    grid-template-columns: 1fr;
  }
  .hub .paths button {
    padding: 0.7rem;
  }
  .status {
    gap: 0.6rem;
  }
  .tabs {
    gap: 0.3rem;
  }
  .tabs button {
    padding: 0.45rem 0.55rem;
  }
}
</style>
