<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { renderCustomIconSvg } from "../icons";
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
  { key: "map", name: "知识地图", icon: "compass" },
  { key: "review", name: "我的复习", icon: "note" },
  { key: "lab", name: "动手实验", icon: "algo" },
  { key: "ask", name: "站内问答", icon: "interview" },
  { key: "health", name: "内容健康", icon: "shield" },
] as const;

const { records, saved, now, mark } = useProgress("articles");
const pane = ref("map");
const track = ref(0);
const step = ref(0);
const revealed = ref(false);
const filter = ref("due");

const route = computed(() => paths[track.value]);
const selected = computed(() => route.value.items[step.value]);
const done = (path: string) => records.value[path]?.rating === "done";
const isRetry = (path: string) => records.value[path]?.rating === "retry";
const doneCount = (t: number) => paths[t].items.filter((it) => done(it.path)).length;
const total = computed(() => lessons.filter((l) => done(l.path)).length);
const overallPct = computed(() =>
  lessons.length ? Math.round((total.value / lessons.length) * 100) : 0,
);
const routePct = computed(() =>
  route.value.items.length
    ? Math.round((doneCount(track.value) / route.value.items.length) * 100)
    : 0,
);

const marked = computed(() =>
  articles.value
    .filter((a) => records.value[a.path])
    .sort((a, b) => records.value[a.path].due - records.value[b.path].due),
);
const due = computed(() => marked.value.filter((a) => records.value[a.path].due <= now.value));
const retryCount = computed(() => marked.value.filter((a) => !done(a.path)).length);
const review = computed(() =>
  filter.value === "due"
    ? due.value
    : filter.value === "retry"
      ? marked.value.filter((a) => !done(a.path))
      : marked.value,
);
const first = computed(() => lessons.find((item) => !done(item.path)) || lessons[0]);
const selectedRecord = computed(() => records.value[selected.value.path]);
const healthCount = computed(() => rt.value.health.issues.length);

function icon(name: string, size = 16) {
  return renderCustomIconSvg(name, size, "nj-btn-icon");
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString("zh-CN");
}

function findLesson(path: string) {
  return lessons.find((x) => x.path === path);
}

function readLocation() {
  if (typeof window === "undefined") return;
  const [name, t, s] = (new URLSearchParams(window.location.search).get("view") || "map").split(
    "-",
  );
  pane.value = views.some((v) => v.key === name) ? name : "map";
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
  document.querySelector(".hub .journey")?.scrollIntoView({ block: "center", behavior: "smooth" });
}

function viewRoute(t: number) {
  const next = paths[t].items.findIndex((i) => !done(i.path));
  go("map", t, Math.max(0, next));
  if (typeof window !== "undefined" && window.innerWidth < 820) jump();
}

function onKeydown(e: KeyboardEvent) {
  if (pane.value !== "map" || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
  const target = e.target as HTMLElement | null;
  if (
    target &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.tagName === "SELECT" ||
      target.isContentEditable)
  ) {
    return;
  }
  if (e.key === "ArrowLeft" && step.value > 0) {
    e.preventDefault();
    go("map", track.value, step.value - 1);
  } else if (e.key === "ArrowRight" && step.value + 1 < route.value.items.length) {
    e.preventDefault();
    go("map", track.value, step.value + 1);
  }
}

onMounted(() => {
  readLocation();
  window.addEventListener("popstate", readLocation);
  window.addEventListener("keydown", onKeydown);
});
onUnmounted(() => {
  window.removeEventListener("popstate", readLocation);
  window.removeEventListener("keydown", onKeydown);
});
</script>

<template>
  <section class="hub not-content" aria-label="学习中心">
    <header class="hero-card">
      <div class="hero-main">
        <div class="hero-eyebrow">
          <span class="eyebrow-icon" v-html="icon('spark', 14)" />
          <span>学习工作台</span>
        </div>
        <div class="hero-headline">
          <strong>已完成 {{ total }} / {{ lessons.length }} 个知识点</strong>
          <span class="pct-pill">{{ overallPct }}%</span>
        </div>
        <div
          class="progress-track lg"
          role="progressbar"
          :aria-valuenow="total"
          aria-valuemin="0"
          :aria-valuemax="lessons.length"
          aria-label="整体学习进度"
        >
          <span class="progress-fill" :style="{ width: overallPct + '%' }" />
        </div>
        <p class="hero-sub">6 条工程主线 · 间隔重复自测 · 进度仅存储在当前浏览器本地</p>
      </div>
      <div class="hero-side">
        <div class="stat-grid">
          <div class="stat-tile">
            <small>路线进度</small>
            <strong>{{ total }}<span class="stat-denom"> / {{ lessons.length }}</span></strong>
          </div>
          <button
            type="button"
            class="stat-tile stat-action"
            :class="{ 'is-due': due.length > 0 }"
            @click="go('review')"
          >
            <small>到期文章</small>
            <strong>{{ due.length }}</strong>
          </button>
          <button type="button" class="stat-tile stat-action" @click="go('review')">
            <small>已记录</small>
            <strong>{{ marked.length }}</strong>
          </button>
        </div>
        <a class="nj-btn nj-btn-outline hero-cta" :href="url('/leetcode/training.html')">
          <span class="btn-icon-wrap" v-html="icon('terminal', 15)" />
          <span>前往刷题训练</span>
          <svg class="nj-arrow" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 11 11 5M6.5 5H11v4.5" />
          </svg>
        </a>
      </div>
    </header>

    <div class="tabs-scroll">
      <nav class="tabs" aria-label="学习工具">
        <button
          v-for="v in views"
          :key="v.key"
          type="button"
          class="tab-btn"
          :aria-pressed="pane === v.key"
          @click="go(v.key)"
        >
          <span class="btn-icon-wrap" v-html="icon(v.icon, 15)" />
          <span>{{ v.name }}</span>
          <span v-if="v.key === 'map'" class="tab-badge">{{ total }}/{{ lessons.length }}</span>
          <span v-else-if="v.key === 'review' && due.length > 0" class="tab-badge is-amber">
            {{ due.length }}
          </span>
          <span v-else-if="v.key === 'health' && healthCount > 0" class="tab-badge">
            {{ healthCount }}
          </span>
        </button>
      </nav>
    </div>

    <p v-if="!saved" class="alert-banner" role="alert">
      当前浏览器无法保存学习记录，请先检查本地存储权限。
    </p>

    <template v-if="pane === 'map'">
      <div class="section-head">
        <div>
          <h2 class="section-title">选择一条路线</h2>
          <p class="section-desc">按工程问题串起核心文档，先独立回答，再核对原文与自评。</p>
        </div>
        <button
          type="button"
          class="nj-btn nj-btn-primary"
          @click="
            go('map', first.track, first.step);
            jump();
          "
        >
          <span>{{ total === lessons.length ? "重温起点" : "继续学习" }}</span>
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
        </button>
      </div>

      <div class="paths" role="group" aria-label="学习路线">
        <button
          v-for="(p, i) in paths"
          :key="p.title"
          type="button"
          class="path-card"
          :class="{ 'is-complete': doneCount(i) === p.items.length }"
          :aria-pressed="i === track"
          @click="viewRoute(i)"
        >
          <div class="path-meta">
            <span class="path-num">{{ String(i + 1).padStart(2, "0") }}</span>
            <span v-if="doneCount(i) === p.items.length" class="status-pill is-done">
              ✓ 已完成
            </span>
            <span v-else class="path-count">
              {{ doneCount(i) }} / {{ p.items.length }}
            </span>
          </div>
          <div class="path-body">
            <strong class="path-title">{{ p.title }}</strong>
            <span class="path-goal">{{ p.goal }}</span>
          </div>
          <div
            class="progress-track sm"
            role="progressbar"
            :aria-valuenow="doneCount(i)"
            aria-valuemin="0"
            :aria-valuemax="p.items.length"
            :aria-label="p.title + '进度'"
          >
            <span
              class="progress-fill"
              :style="{ width: Math.round((doneCount(i) / p.items.length) * 100) + '%' }"
            />
          </div>
        </button>
      </div>

      <div class="route-banner">
        <div class="route-banner-left">
          <span class="route-tag">路线 {{ String(track + 1).padStart(2, "0") }}</span>
          <strong class="route-banner-title">{{ route.title }}</strong>
          <span class="route-banner-goal">{{ route.goal }}</span>
        </div>
        <span class="route-banner-stat">{{ doneCount(track) }} / {{ route.items.length }} 已掌握 · {{ routePct }}%</span>
      </div>

      <div class="journey">
        <ol class="stepper" aria-label="路线站点">
          <li
            v-for="(item, i) in route.items"
            :key="item.path"
            class="step-item"
            :class="{
              'is-active': step === i,
              'is-done': done(item.path),
              'is-retry': isRetry(item.path),
            }"
          >
            <button
              type="button"
              class="step-btn"
              :aria-current="step === i ? 'step' : undefined"
              @click="go('map', track, i)"
            >
              <span class="step-dot" aria-hidden="true">
                <svg v-if="done(item.path)" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m3.5 8.5 3 3 6-6.5" />
                </svg>
                <span v-else>{{ i + 1 }}</span>
              </span>
              <span class="step-card">
                <span class="step-name">{{ item.name }}</span>
                <span v-if="isRetry(item.path)" class="status-pill is-amber">重练</span>
                <span v-else-if="done(item.path)" class="status-pill is-done">掌握</span>
              </span>
            </button>
          </li>
        </ol>

        <section :key="selected.path" class="quiz-card" aria-live="polite">
          <div class="quiz-head">
            <div class="quiz-head-left">
              <span class="station-pill">{{ step + 1 }} / {{ route.items.length }}</span>
              <span class="station-name">{{ selected.name }}</span>
              <span v-if="done(selected.path)" class="status-pill is-done">已掌握</span>
              <span v-else-if="isRetry(selected.path)" class="status-pill is-amber">需复习</span>
              <span v-else class="status-pill is-neutral">待自测</span>
            </div>
            <a v-if="step > 0" class="prior-chip" :href="url(route.items[step - 1].path)">
              <span>先修 · {{ route.items[step - 1].name }}</span>
            </a>
          </div>

          <div class="quiz-question-wrap">
            <span class="q-label">自测问题</span>
            <h3 class="quiz-question">{{ selected.question }}</h3>
          </div>

          <div class="quiz-actions">
            <button
              type="button"
              class="nj-btn nj-btn-primary"
              :aria-expanded="revealed"
              @click="revealed = !revealed"
            >
              <span>{{ revealed ? "收起答案" : "核对答案" }}</span>
              <svg
                class="chevron-icon"
                :class="{ 'is-open': revealed }"
                viewBox="0 0 16 16"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="m4 6 4 4 4-4" />
              </svg>
            </button>
            <a class="nj-btn nj-btn-outline" :href="url(selected.path)">
              <span>阅读原文</span>
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 11 11 5M6.5 5H11v4.5" />
              </svg>
            </a>
            <span class="kbd-hint">
              <kbd>←</kbd><kbd>→</kbd> 切换站点
            </span>
          </div>

          <Transition name="nj-reveal">
            <div v-if="revealed" class="answer-panel">
              <div class="answer-label">参考答案</div>
              <p class="answer-text">{{ selected.answer }}</p>
              <div class="rating-bar">
                <span class="rating-label">自评掌握情况</span>
                <div class="rating-buttons">
                  <button
                    type="button"
                    class="nj-btn nj-btn-retry"
                    :aria-pressed="isRetry(selected.path)"
                    @click="mark(selected.path, 'retry')"
                  >
                    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M2.5 8a5.5 5.5 0 1 1 1.6 3.9M2.5 12V8h4" />
                    </svg>
                    <span>明天再练</span>
                  </button>
                  <button
                    type="button"
                    class="nj-btn nj-btn-done"
                    :aria-pressed="done(selected.path)"
                    @click="mark(selected.path, 'done')"
                  >
                    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="m3.2 8.4 3 3 6.6-6.8" />
                    </svg>
                    <span>已掌握</span>
                  </button>
                </div>
              </div>
            </div>
          </Transition>

          <div v-if="selectedRecord" class="record-bar" role="status">
            <span class="record-info">
              已练习 {{ selectedRecord.attempts }} 次 · 下次复习
              <strong>{{ formatDate(selectedRecord.due) }}</strong>
            </span>
            <button type="button" class="nj-btn nj-btn-ghost sm" @click="mark(selected.path, null)">
              清除记录
            </button>
          </div>

          <div class="quiz-footer">
            <button
              type="button"
              class="nj-btn nj-btn-outline sm"
              :disabled="step === 0"
              @click="go('map', track, step - 1)"
            >
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M13 8H3M7 4 3 8l4 4" />
              </svg>
              <span>{{ step > 0 ? "上一站 · " + route.items[step - 1].name : "已是起点" }}</span>
            </button>
            <button
              v-if="step + 1 < route.items.length"
              type="button"
              class="nj-btn nj-btn-soft sm"
              @click="go('map', track, step + 1)"
            >
              <span>下一站 · {{ route.items[step + 1].name }}</span>
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </button>
            <button
              v-else
              type="button"
              class="nj-btn nj-btn-soft sm"
              @click="viewRoute((track + 1) % paths.length)"
            >
              <span>切换路线 · {{ paths[(track + 1) % paths.length].title }}</span>
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </button>
          </div>
        </section>
      </div>
    </template>

    <section v-else-if="pane === 'review'" class="panel-card">
      <div class="section-head tight">
        <div>
          <h2 class="section-title">我的复习</h2>
          <p class="section-desc">
            标记“需复习”后间隔 1 天；连续掌握后按 3、7、14、30 天递增。下方按复习时间排序。
          </p>
        </div>
      </div>
      <div class="filter-bar" role="group" aria-label="复习筛选">
        <button
          v-for="tab in [
            { id: 'due', label: '已到期', count: due.length },
            { id: 'retry', label: '需复习', count: retryCount },
            { id: 'all', label: '全部记录', count: marked.length },
          ]"
          :key="tab.id"
          type="button"
          class="nj-chip"
          :aria-pressed="filter === tab.id"
          @click="filter = tab.id"
        >
          <span>{{ tab.label }}</span>
          <span class="chip-count">{{ tab.count }}</span>
        </button>
      </div>

      <div v-if="!review.length" class="empty-state">
        <span class="empty-icon" v-html="icon('compass', 24)" />
        <strong>当前筛选下暂无记录</strong>
        <p>可以先在知识地图做一道自测，或在任意文章末尾点击“已掌握 / 需复习”。</p>
        <button type="button" class="nj-btn nj-btn-primary sm" @click="go('map')">
          前往知识地图 →
        </button>
      </div>

      <div v-else class="review-list">
        <article v-for="page in review" :key="page.path" class="review-card">
          <div class="review-card-head">
            <a class="review-title" :href="url(page.path)">
              <span>{{ page.title }}</span>
              <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 11 11 5M6.5 5H11v4.5" />
              </svg>
            </a>
            <div class="review-meta">
              <span
                class="status-pill"
                :class="
                  records[page.path].due <= now
                    ? 'is-amber'
                    : done(page.path)
                      ? 'is-done'
                      : 'is-amber'
                "
              >
                {{
                  records[page.path].due <= now
                    ? "已到期"
                    : done(page.path)
                      ? "已掌握"
                      : "需复习"
                }}
              </span>
              <span class="meta-text">
                {{ records[page.path].attempts }} 次 · {{ formatDate(records[page.path].due) }}
              </span>
            </div>
          </div>

          <details v-if="findLesson(page.path)" class="qa-details">
            <summary class="qa-summary">
              <span>{{ findLesson(page.path)?.question }}</span>
              <svg class="qa-chevron" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m4 6 4 4 4-4" />
              </svg>
            </summary>
            <p class="qa-answer">{{ findLesson(page.path)?.answer }}</p>
          </details>

          <div class="review-actions">
            <button
              type="button"
              class="nj-btn nj-btn-retry sm"
              :aria-pressed="!done(page.path)"
              @click="mark(page.path, 'retry')"
            >
              需复习
            </button>
            <button
              type="button"
              class="nj-btn nj-btn-done sm"
              :aria-pressed="done(page.path)"
              @click="mark(page.path, 'done')"
            >
              已掌握
            </button>
            <button type="button" class="nj-btn nj-btn-ghost sm" @click="mark(page.path, null)">
              清除记录
            </button>
          </div>
        </article>
      </div>
    </section>

    <section v-else-if="pane === 'lab'" class="panel-card">
      <div class="section-head tight">
        <div>
          <h2 class="section-title">窗口如何向右移动？</h2>
          <p class="section-desc">
            改变一项输入，先猜窗口里的最大值，再逐步运行。下标从 0 开始，高亮描边表示本轮刚读到的元素。
          </p>
        </div>
        <a
          class="nj-btn nj-btn-outline sm"
          :href="url('/leetcode/solutions/window-and-prefix.html')"
        >
          <span>查看复杂度分析与题解 →</span>
        </a>
      </div>
      <AlgorithmLab :runtime="rt" />
    </section>

    <LocalAnswers v-else-if="pane === 'ask'" :runtime="rt" />
    <HealthReport v-else :runtime="rt" />

    <footer class="hub-footer">
      <span>学习记录只保留在当前浏览器，清除站点数据后将丢失。</span>
      <a class="footer-link" :href="url('/guide.html')">全部目录 →</a>
    </footer>
  </section>
</template>

<style scoped>
.hub {
  --nj-accent: var(--sl-color-accent, var(--vp-c-brand-1, var(--vp-c-accent, #14b8a6)));
  --nj-accent-hi: var(--sl-color-accent-high, var(--vp-c-brand-1, var(--vp-c-accent, #0f766e)));
  --nj-surface: var(--sl-color-bg-nav, var(--vp-c-bg-soft, var(--vp-c-bg-alt, #111827)));
  --nj-surface-2: var(--sl-color-bg, var(--vp-c-bg, #0b0e17));
  --nj-border: var(
    --sl-color-hairline,
    var(--vp-c-divider, color-mix(in srgb, currentColor 14%, transparent))
  );
  --nj-border-strong: color-mix(in srgb, currentColor 24%, transparent);
  --nj-muted: var(--sl-color-gray-3, var(--vp-c-text-2, color-mix(in srgb, currentColor 68%, transparent)));
  --nj-solid-bg: var(--nj-btn-primary-bg, #0f766e);
  --nj-solid-hover: var(--nj-btn-primary-hover, #115e59);
  --nj-solid-fg: var(--nj-btn-primary-fg, #ffffff);
  --nj-ok: var(--nj-done, #047857);
  --nj-warn: var(--nj-amber, #b45309);
  --nj-err: var(--nj-danger, #be123c);
  --nj-wash: color-mix(in srgb, var(--nj-accent) 9%, transparent);
  --nj-wash-strong: color-mix(in srgb, var(--nj-accent) 15%, transparent);

  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  font-size: 0.95rem;
  line-height: 1.5;
  color: inherit;
  margin-top: 0.5rem;
}

.hub,
.hub :deep(*),
.hub :deep(*::before),
.hub :deep(*::after) {
  box-sizing: border-box;
}

/* Hard reset against host prose margins */
.hub :deep(h2),
.hub :deep(h3),
.hub :deep(p),
.hub :deep(ol),
.hub :deep(ul),
.hub :deep(li),
.hub :deep(details),
.hub :deep(summary),
.hub :deep(button),
.hub :deep(a),
.hub :deep(input),
.hub :deep(select),
.hub :deep(small) {
  margin: 0;
}

.hub :deep(h2),
.hub :deep(h3) {
  border: 0;
  padding: 0;
  line-height: 1.35;
}

.hub :deep(a) {
  text-decoration: none;
}

/* Shared button primitives */
.hub :deep(.nj-btn),
.hub :deep(.nj-chip) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.42rem;
  min-height: 2.45rem;
  padding: 0.5rem 0.95rem;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  border-radius: 10px;
  border: 1px solid var(--nj-border-strong);
  background: transparent;
  color: inherit;
  cursor: pointer;
  vertical-align: middle;
  transition:
    background-color 0.16s ease,
    border-color 0.16s ease,
    color 0.16s ease,
    box-shadow 0.16s ease,
    transform 0.12s ease;
}

.hub :deep(.nj-btn.sm) {
  min-height: 2.15rem;
  padding: 0.36rem 0.78rem;
  font-size: 0.84rem;
  border-radius: 8px;
}

.hub :deep(.nj-btn:focus-visible),
.hub :deep(.nj-chip:focus-visible),
.tab-btn:focus-visible,
.path-card:focus-visible,
.step-btn:focus-visible,
.stat-action:focus-visible {
  outline: 2px solid var(--nj-accent);
  outline-offset: 2px;
}

.hub :deep(.nj-btn:disabled) {
  opacity: 0.42;
  cursor: not-allowed;
}

.hub :deep(.nj-btn-primary) {
  background: var(--nj-solid-bg);
  border-color: var(--nj-solid-bg);
  color: var(--nj-solid-fg);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.18);
}

.hub :deep(.nj-btn-primary:hover:not(:disabled)) {
  background: var(--nj-solid-hover);
  border-color: var(--nj-solid-hover);
  color: var(--nj-solid-fg);
}

.hub :deep(.nj-btn-outline) {
  background: var(--nj-surface-2);
  border-color: var(--nj-border-strong);
  color: inherit;
}

.hub :deep(.nj-btn-outline:hover:not(:disabled)) {
  border-color: var(--nj-accent);
  color: var(--nj-accent-hi);
  background: var(--nj-wash);
}

.hub :deep(.nj-btn-soft) {
  background: var(--nj-wash);
  border-color: color-mix(in srgb, var(--nj-accent) 36%, transparent);
  color: var(--nj-accent-hi);
}

.hub :deep(.nj-btn-soft:hover:not(:disabled)) {
  background: var(--nj-wash-strong);
  border-color: var(--nj-accent);
}

.hub :deep(.nj-btn-ghost) {
  border-color: transparent;
  background: transparent;
  color: var(--nj-muted);
}

.hub :deep(.nj-btn-ghost:hover:not(:disabled)) {
  background: color-mix(in srgb, currentColor 7%, transparent);
  color: inherit;
}

.hub :deep(.nj-btn-retry) {
  background: var(--nj-surface-2);
  border-color: color-mix(in srgb, var(--nj-warn) 35%, var(--nj-border));
  color: inherit;
}

.hub :deep(.nj-btn-retry:hover:not(:disabled)),
.hub :deep(.nj-btn-retry[aria-pressed="true"]) {
  background: color-mix(in srgb, var(--nj-warn) 14%, transparent);
  border-color: var(--nj-warn);
  color: var(--nj-warn);
}

.hub :deep(.nj-btn-done) {
  background: var(--nj-surface-2);
  border-color: color-mix(in srgb, var(--nj-ok) 35%, var(--nj-border));
  color: inherit;
}

.hub :deep(.nj-btn-done:hover:not(:disabled)),
.hub :deep(.nj-btn-done[aria-pressed="true"]) {
  background: color-mix(in srgb, var(--nj-ok) 14%, transparent);
  border-color: var(--nj-ok);
  color: var(--nj-ok);
}

.hub :deep(.nj-chip) {
  min-height: 2.15rem;
  padding: 0.34rem 0.78rem;
  font-size: 0.85rem;
  border-radius: 999px;
  border-color: var(--nj-border);
  background: var(--nj-surface-2);
}

.hub :deep(.nj-chip:hover) {
  border-color: color-mix(in srgb, var(--nj-accent) 45%, transparent);
  color: var(--nj-accent-hi);
}

.hub :deep(.nj-chip[aria-pressed="true"]) {
  background: var(--nj-wash-strong);
  border-color: var(--nj-accent);
  color: var(--nj-accent-hi);
}

.chip-count {
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  padding: 0.08rem 0.42rem;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 11%, transparent);
}

/* Status pills */
.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  font-size: 0.75rem;
  font-weight: 650;
  line-height: 1.2;
  padding: 0.22rem 0.56rem;
  border-radius: 999px;
  white-space: nowrap;
  flex-shrink: 0;
}

.status-pill.is-done {
  background: color-mix(in srgb, var(--nj-ok) 14%, transparent);
  color: var(--nj-ok);
}

.status-pill.is-amber {
  background: color-mix(in srgb, var(--nj-warn) 15%, transparent);
  color: var(--nj-warn);
}

.status-pill.is-neutral {
  background: color-mix(in srgb, currentColor 8%, transparent);
  color: var(--nj-muted);
}

.btn-icon-wrap,
.eyebrow-icon,
.empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.hub :deep(.nj-btn-icon) {
  display: block;
}

/* Overview Hero Card */
.hero-card {
  position: relative;
  overflow: hidden;
  display: grid;
  grid-template-columns: minmax(0, 1.18fr) minmax(260px, 0.92fr);
  gap: 1.5rem;
  align-items: center;
  padding: 1.5rem 1.75rem;
  border-radius: 18px;
  border: 1px solid var(--nj-border);
  background:
    radial-gradient(
      520px 220px at 96% 8%,
      color-mix(in srgb, var(--nj-accent) 13%, transparent),
      transparent 70%
    ),
    var(--nj-surface);
}

.hero-main {
  display: flex;
  flex-direction: column;
  gap: 0.72rem;
  min-width: 0;
}

.hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  align-self: flex-start;
  padding: 0.22rem 0.62rem;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 650;
  letter-spacing: 0.02em;
  color: var(--nj-accent-hi);
  background: var(--nj-wash);
  border: 1px solid color-mix(in srgb, var(--nj-accent) 26%, transparent);
}

.hero-headline {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.hero-headline strong {
  font-size: 1.38rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.pct-pill {
  font-size: 0.85rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--nj-accent-hi);
}

.hero-sub {
  font-size: 0.86rem;
  color: var(--nj-muted);
}

.hero-side {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.6rem;
}

.stat-tile {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.8rem 0.9rem;
  border-radius: 12px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface-2);
  text-align: start;
  color: inherit;
  font: inherit;
}

.stat-action {
  cursor: pointer;
  transition:
    border-color 0.16s ease,
    background-color 0.16s ease;
}

.stat-action:hover {
  border-color: var(--nj-accent);
  background: var(--nj-wash);
}

.stat-action.is-due {
  border-color: color-mix(in srgb, var(--nj-warn) 48%, transparent);
  background: color-mix(in srgb, var(--nj-warn) 8%, var(--nj-surface-2));
}

.stat-tile small {
  font-size: 0.76rem;
  color: var(--nj-muted);
}

.stat-tile strong {
  font-size: 1.35rem;
  font-weight: 700;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
}

.stat-denom {
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--nj-muted);
}

.hero-cta {
  width: 100%;
}

/* Styled progress bar */
.progress-track {
  width: 100%;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 11%, transparent);
  overflow: hidden;
}

.progress-track.lg {
  height: 8px;
}

.progress-track.sm {
  height: 5px;
}

.progress-fill {
  display: block;
  height: 100%;
  min-width: 0;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--nj-solid-bg), var(--nj-accent));
  transition: width 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Segmented Tabs */
.tabs-scroll {
  overflow-x: auto;
  scrollbar-width: none;
  padding-bottom: 2px;
}

.tabs-scroll::-webkit-scrollbar {
  display: none;
}

.tabs {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.32rem;
  border-radius: 14px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface);
  min-width: max-content;
}

.tab-btn {
  flex: 1 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.42rem;
  min-height: 2.35rem;
  padding: 0.42rem 0.95rem;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  border-radius: 10px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--nj-muted);
  cursor: pointer;
  transition:
    background-color 0.16s ease,
    border-color 0.16s ease,
    color 0.16s ease,
    box-shadow 0.16s ease;
}

.tab-btn:hover {
  color: inherit;
  background: color-mix(in srgb, currentColor 5%, transparent);
}

.tab-btn[aria-pressed="true"] {
  color: var(--nj-accent-hi);
  background: var(--nj-surface-2);
  border-color: color-mix(in srgb, var(--nj-accent) 32%, var(--nj-border));
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

.tab-badge {
  font-size: 0.72rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  padding: 0.08rem 0.42rem;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 10%, transparent);
  color: var(--nj-muted);
}

.tab-badge.is-amber {
  background: color-mix(in srgb, var(--nj-warn) 18%, transparent);
  color: var(--nj-warn);
}

.alert-banner {
  padding: 0.75rem 1rem;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, var(--nj-warn) 45%, transparent);
  background: color-mix(in srgb, var(--nj-warn) 12%, transparent);
  color: var(--nj-warn);
  font-size: 0.88rem;
  font-weight: 600;
}

/* Section header */
.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.85rem 1.25rem;
}

.section-head.tight {
  margin-bottom: 1.1rem;
}

.section-title {
  font-size: 1.24rem;
  font-weight: 700;
  letter-spacing: -0.015em;
}

.section-desc {
  margin-top: 0.28rem !important;
  font-size: 0.88rem;
  color: var(--nj-muted);
}

/* Route Grid */
.paths {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.85rem;
}

.path-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 0.85rem;
  height: 100%;
  padding: 1.1rem 1.15rem;
  border-radius: 14px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface);
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
  transition:
    border-color 0.16s ease,
    background-color 0.16s ease,
    box-shadow 0.16s ease,
    transform 0.14s ease;
}

.path-card:hover {
  border-color: color-mix(in srgb, var(--nj-accent) 48%, var(--nj-border));
  transform: translateY(-1px);
}

.path-card[aria-pressed="true"] {
  border-color: var(--nj-accent);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--nj-accent) 10%, transparent), transparent 65%),
    var(--nj-surface);
  box-shadow:
    0 0 0 1px color-mix(in srgb, var(--nj-accent) 35%, transparent),
    0 8px 20px -10px color-mix(in srgb, var(--nj-accent) 45%, transparent);
}

.path-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  width: 100%;
}

.path-num {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.76rem;
  font-weight: 700;
  padding: 0.16rem 0.5rem;
  border-radius: 6px;
  background: color-mix(in srgb, currentColor 8%, transparent);
  color: var(--nj-muted);
}

.path-card[aria-pressed="true"] .path-num {
  background: var(--nj-solid-bg);
  color: var(--nj-solid-fg);
}

.path-count {
  font-size: 0.8rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--nj-muted);
}

.path-body {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.path-title {
  font-size: 1.02rem;
  font-weight: 700;
  line-height: 1.35;
}

.path-goal {
  font-size: 0.82rem;
  color: var(--nj-muted);
  line-height: 1.45;
}

.path-card.is-complete .progress-fill {
  background: var(--nj-ok);
}

/* Route context strip */
.route-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.6rem 1rem;
  padding: 0.75rem 1rem;
  border-radius: 12px;
  border: 1px solid var(--nj-border);
  background: color-mix(in srgb, var(--nj-accent) 6%, var(--nj-surface));
}

.route-banner-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.55rem;
}

.route-tag {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.74rem;
  font-weight: 700;
  padding: 0.16rem 0.5rem;
  border-radius: 6px;
  background: var(--nj-wash-strong);
  color: var(--nj-accent-hi);
}

.route-banner-title {
  font-size: 0.96rem;
  font-weight: 700;
}

.route-banner-goal {
  font-size: 0.86rem;
  color: var(--nj-muted);
}

.route-banner-stat {
  font-size: 0.82rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--nj-accent-hi);
}

/* Split Journey Workspace */
.journey {
  display: grid;
  grid-template-columns: minmax(250px, 340px) minmax(0, 1fr);
  gap: 1.25rem;
  align-items: start;
}

/* Connected Vertical Timeline Stepper */
.stepper {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.step-item {
  position: relative;
  padding-block: 0.28rem;
}

/* Continuous vertical rail passing through exact center of 2rem track (x = 1rem) */
.step-item::before,
.step-item::after {
  content: "";
  position: absolute;
  left: calc(1rem - 1px);
  width: 2px;
  background: var(--nj-border-strong);
  pointer-events: none;
  z-index: 0;
}

.step-item::before {
  top: 0;
  bottom: 50%;
}

.step-item::after {
  top: 50%;
  bottom: 0;
}

.step-item:first-child::before,
.step-item:last-child::after {
  display: none;
}

.step-item.is-done::before,
.step-item.is-done::after {
  background: color-mix(in srgb, var(--nj-ok) 55%, var(--nj-border));
}

.step-btn {
  position: relative;
  z-index: 1;
  width: 100%;
  display: grid;
  grid-template-columns: 2rem minmax(0, 1fr);
  align-items: center;
  gap: 0.7rem;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}

.step-dot {
  position: relative;
  z-index: 2;
  width: 1.85rem;
  height: 1.85rem;
  justify-self: center;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-size: 0.8rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  border: 2px solid var(--nj-border-strong);
  background: var(--nj-surface-2);
  color: var(--nj-muted);
  transition:
    background-color 0.16s ease,
    border-color 0.16s ease,
    color 0.16s ease,
    box-shadow 0.16s ease;
}

.step-item.is-done .step-dot {
  background: var(--nj-ok);
  border-color: var(--nj-ok);
  color: #ffffff;
}

.step-item.is-retry .step-dot {
  background: color-mix(in srgb, var(--nj-warn) 18%, var(--nj-surface-2));
  border-color: var(--nj-warn);
  color: var(--nj-warn);
}

.step-item.is-active .step-dot {
  background: var(--nj-solid-bg);
  border-color: var(--nj-accent);
  color: var(--nj-solid-fg);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--nj-accent) 22%, transparent);
}

.step-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  min-height: 3.15rem;
  padding: 0.72rem 0.95rem;
  border-radius: 12px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface);
  transition:
    border-color 0.16s ease,
    background-color 0.16s ease,
    color 0.16s ease;
}

.step-btn:hover .step-card {
  border-color: color-mix(in srgb, var(--nj-accent) 48%, var(--nj-border));
}

.step-item.is-active .step-card {
  border-color: var(--nj-accent);
  background: color-mix(in srgb, var(--nj-accent) 10%, var(--nj-surface));
  color: var(--nj-accent-hi);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--nj-accent) 25%, transparent);
}

.step-name {
  font-size: 0.93rem;
  font-weight: 600;
  line-height: 1.35;
}

/* Interactive Quiz Card */
.quiz-card {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: 1.3rem;
  padding: 1.55rem 1.7rem;
  border-radius: 16px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface);
  min-width: 0;
}

.quiz-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.55rem 0.9rem;
}

.quiz-head-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.station-pill {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.78rem;
  font-weight: 700;
  padding: 0.2rem 0.52rem;
  border-radius: 7px;
  background: var(--nj-wash);
  color: var(--nj-accent-hi);
}

.station-name {
  font-size: 0.95rem;
  font-weight: 700;
}

.prior-chip {
  font-size: 0.8rem;
  font-weight: 600;
  padding: 0.24rem 0.65rem;
  border-radius: 999px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface-2);
  color: var(--nj-muted);
  transition:
    border-color 0.16s ease,
    color 0.16s ease;
}

.prior-chip:hover {
  border-color: var(--nj-accent);
  color: var(--nj-accent-hi);
}

.quiz-question-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.q-label {
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--nj-muted);
}

.quiz-question {
  font-size: 1.28rem !important;
  font-weight: 700 !important;
  line-height: 1.5 !important;
  letter-spacing: -0.01em;
}

.quiz-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.chevron-icon {
  transition: transform 0.2s ease;
}

.chevron-icon.is-open {
  transform: rotate(180deg);
}

.kbd-hint {
  margin-inline-start: auto;
  display: inline-flex;
  align-items: center;
  gap: 0.28rem;
  font-size: 0.78rem;
  color: var(--nj-muted);
}

.kbd-hint kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.35rem;
  height: 1.35rem;
  padding-inline: 0.3rem;
  border-radius: 5px;
  border: 1px solid var(--nj-border-strong);
  background: var(--nj-surface-2);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.7rem;
  color: inherit;
}

@container (max-width: 460px) {
  .kbd-hint {
    display: none;
  }
}

/* Answer Reveal Panel */
.answer-panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.15rem 1.25rem;
  border-radius: 12px;
  border: 1px solid color-mix(in srgb, var(--nj-accent) 26%, var(--nj-border));
  border-inline-start: 3px solid var(--nj-accent);
  background: color-mix(in srgb, var(--nj-accent) 6%, var(--nj-surface-2));
}

.answer-label {
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--nj-accent-hi);
}

.answer-text {
  font-size: 0.98rem;
  line-height: 1.65;
}

.rating-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.65rem 1rem;
  padding-top: 0.85rem;
  border-top: 1px dashed var(--nj-border-strong);
}

.rating-label {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--nj-muted);
}

.rating-buttons {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.record-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem 0.75rem;
  padding: 0.62rem 0.9rem;
  border-radius: 10px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface-2);
  font-size: 0.84rem;
  color: var(--nj-muted);
}

.record-info strong {
  color: inherit;
  font-variant-numeric: tabular-nums;
}

.quiz-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.6rem;
  padding-top: 1rem;
  border-top: 1px solid var(--nj-border);
}

/* Reveal transition */
.nj-reveal-enter-active,
.nj-reveal-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.nj-reveal-enter-from,
.nj-reveal-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (prefers-reduced-motion: reduce) {
  .progress-fill,
  .chevron-icon,
  .nj-reveal-enter-active,
  .nj-reveal-leave-active {
    transition: none;
  }
}

/* Generic Panel Card for Review / Lab / Ask / Health */
.hub :deep(.panel-card) {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
  padding: 1.5rem 1.65rem;
  border-radius: 16px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface);
}

.filter-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  text-align: center;
  padding: 2.5rem 1.25rem;
  border-radius: 14px;
  border: 1px dashed var(--nj-border-strong);
  background: var(--nj-surface-2);
}

.empty-icon {
  width: 3rem;
  height: 3rem;
  border-radius: 12px;
  background: var(--nj-wash);
  color: var(--nj-accent-hi);
}

.empty-state p {
  font-size: 0.88rem;
  color: var(--nj-muted);
  max-width: 28rem;
}

.review-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.review-card {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1.05rem 1.15rem;
  border-radius: 12px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface-2);
}

.review-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
}

.review-title {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.98rem;
  font-weight: 700;
  color: inherit;
}

.review-title:hover {
  color: var(--nj-accent-hi);
}

.review-meta {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.meta-text {
  font-size: 0.82rem;
  color: var(--nj-muted);
  font-variant-numeric: tabular-nums;
}

.qa-details {
  border-radius: 10px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface);
  overflow: hidden;
}

.qa-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  padding: 0.68rem 0.9rem;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  list-style: none;
}

.qa-summary::-webkit-details-marker,
.qa-summary::marker {
  display: none;
}

.qa-chevron {
  flex-shrink: 0;
  color: var(--nj-muted);
  transition: transform 0.18s ease;
}

.qa-details[open] .qa-chevron {
  transform: rotate(180deg);
}

.qa-answer {
  padding: 0 0.9rem 0.8rem;
  font-size: 0.9rem;
  line-height: 1.6;
  color: var(--nj-muted);
}

.review-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

/* Shared input style for nested LocalAnswers & HealthReport */
.hub :deep(input[type="search"]),
.hub :deep(input:not([type])),
.hub :deep(input[type="number"]) {
  min-height: 2.45rem;
  padding: 0.45rem 0.85rem;
  border-radius: 10px;
  border: 1px solid var(--nj-border-strong);
  background: var(--nj-surface-2);
  color: inherit;
  font: inherit;
  font-size: 0.92rem;
  line-height: 1.3;
}

.hub :deep(input[type="search"]:focus),
.hub :deep(input:not([type]):focus),
.hub :deep(input[type="number"]:focus) {
  outline: none;
  border-color: var(--nj-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--nj-accent) 18%, transparent);
}

/* Footer */
.hub-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  padding-top: 0.9rem;
  border-top: 1px solid var(--nj-border);
  font-size: 0.82rem;
  color: var(--nj-muted);
}

.footer-link {
  font-weight: 600;
  color: var(--nj-accent-hi);
}

.footer-link:hover {
  text-decoration: underline;
}

/* Responsive */
@media (max-width: 960px) {
  .hero-card {
    grid-template-columns: 1fr;
    padding: 1.25rem;
  }
  .journey {
    grid-template-columns: minmax(220px, 280px) minmax(0, 1fr);
  }
  .kbd-hint {
    display: none;
  }
}

@media (max-width: 820px) {
  .paths {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .journey {
    grid-template-columns: 1fr;
  }
  .quiz-card,
  .hub :deep(.panel-card) {
    padding: 1.15rem;
  }
}

@media (max-width: 520px) {
  .stat-grid {
    gap: 0.45rem;
  }
  .stat-tile {
    padding: 0.65rem 0.68rem;
  }
  .stat-tile strong {
    font-size: 1.18rem;
  }
  .path-card {
    padding: 0.88rem 0.9rem;
    gap: 0.65rem;
  }
  .path-title {
    font-size: 0.94rem;
  }
  .path-goal {
    display: none;
  }
  .quiz-question {
    font-size: 1.12rem !important;
  }
  .rating-bar {
    flex-direction: column;
    align-items: stretch;
  }
  .rating-buttons {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .quiz-footer .nj-btn {
    flex: 1 1 auto;
  }
}
</style>
