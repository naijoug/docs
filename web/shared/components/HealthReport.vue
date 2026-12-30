<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { getDocsRuntime, resolveDocUrl, type DocsRuntime } from "./runtime";

const props = defineProps<{ runtime?: DocsRuntime }>();
const rt = computed(() => props.runtime ?? getDocsRuntime());
const report = computed(() => rt.value.health);
const url = (path: string) => resolveDocUrl(path, rt.value);

const names: Record<string, string> = {
  "empty-heading": "空章节",
  "empty-page": "空白文章",
  placeholder: "占位文案",
  "empty-code": "空代码块",
  "missing-answer": "缺少题解",
};
const src = ref("");
const filter = ref("");
const rules = computed(() =>
  Object.keys(names).concat(
    [...new Set(report.value.issues.map((r) => r.rule))].filter((k) => !(k in names)),
  ),
);
const filtered = computed(() =>
  report.value.issues.filter(
    (item) =>
      (!filter.value || item.rule === filter.value) &&
      [item.path, item.scope, item.title]
        .join(" ")
        .toLowerCase()
        .includes(src.value.toLowerCase().trim()),
  ),
);
const links = ref<{ pages: number; targets: number; errors: number } | null>(null);
onMounted(async () => {
  if (import.meta.env.DEV) return;
  try {
    const response = await fetch(url("/link-health.json"), { cache: "no-store" });
    if (response.ok && response.headers.get("content-type")?.includes("json"))
      links.value = await response.json();
  } catch {
    /* Local source inventory remains usable without the optional build report. */
  }
});
</script>

<template>
  <section class="panel-card not-content" aria-label="内容健康报告">
    <div class="health-head">
      <h2 class="section-title">内容健康报告</h2>
      <p class="section-desc">
        一个页面可能对应多项待复核记录；空章节也可能是有意保留的时间线占位。
      </p>
    </div>

    <div class="metric-grid">
      <div class="metric-card">
        <small>收录 Markdown</small>
        <strong>{{ report.pages }}</strong>
      </div>
      <div class="metric-card">
        <small>待复核记录</small>
        <strong>{{ report.issues.length }}</strong>
      </div>
      <div class="metric-card">
        <small>静态链接校验</small>
        <strong v-if="links" :class="{ 'is-ok': links.errors === 0, 'is-err': links.errors > 0 }">
          {{ links.errors === 0 ? "0 错误" : links.errors + " 错误" }}
        </strong>
        <span v-else class="metric-pending">未加载报告</span>
        <span v-if="links" class="metric-meta">
          {{ links.pages }} 页 / {{ links.targets }} 目标
        </span>
      </div>
    </div>

    <div class="filter-bar" role="group" aria-label="规则筛选">
      <button type="button" class="nj-chip" :aria-pressed="!filter" @click="filter = ''">
        <span>全部</span>
        <span class="chip-count">{{ report.issues.length }}</span>
      </button>
      <button
        v-for="key in rules"
        :key="key"
        type="button"
        class="nj-chip"
        :aria-pressed="filter === key"
        @click="filter = key"
      >
        <span>{{ names[key] || key }}</span>
        <span class="chip-count">{{ report.issues.filter((r) => r.rule === key).length }}</span>
      </button>
    </div>

    <div class="search-row">
      <input
        v-model="src"
        type="search"
        class="search-input"
        aria-label="筛选待完善内容"
        placeholder="按标题、路径或章节筛选"
      />
      <span class="match-count">共 {{ filtered.length }} 项</span>
    </div>

    <ul v-if="filtered.length" class="issue-list">
      <li v-for="(item, i) in filtered" :key="i" class="issue-item">
        <div class="issue-top">
          <a v-if="item.url" class="issue-title" :href="url(item.url)">{{ item.title }}</a>
          <span v-else class="issue-title">{{ item.title }}</span>
          <span class="rule-pill">{{ names[item.rule] || item.rule }}</span>
        </div>
        <div class="issue-scope">{{ item.scope }}</div>
        <small class="issue-path">{{ item.path }} · 第 {{ item.line }} 行</small>
      </li>
    </ul>
    <div v-else class="empty-msg">当前筛选下没有匹配的待复核记录。</div>
  </section>
</template>

<style scoped>
.health-head {
  display: flex;
  flex-direction: column;
  gap: 0.28rem;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.7rem;
}

.metric-card {
  display: flex;
  flex-direction: column;
  gap: 0.22rem;
  padding: 0.9rem 1rem;
  border-radius: 12px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface-2);
}

.metric-card small {
  font-size: 0.78rem;
  color: var(--nj-muted);
}

.metric-card strong {
  font-size: 1.4rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.metric-card strong.is-ok {
  color: var(--nj-ok);
}

.metric-card strong.is-err {
  color: var(--nj-err);
}

.metric-pending {
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--nj-muted);
}

.metric-meta {
  font-size: 0.76rem;
  color: var(--nj-muted);
  font-variant-numeric: tabular-nums;
}

.filter-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.search-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.search-input {
  flex: 1 1 auto;
  min-width: 0;
}

.match-count {
  flex-shrink: 0;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--nj-muted);
  font-variant-numeric: tabular-nums;
}

.issue-list {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.issue-item {
  display: flex;
  flex-direction: column;
  gap: 0.28rem;
  padding: 0.85rem 1rem;
  border-radius: 10px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface-2);
  overflow-wrap: anywhere;
}

.issue-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.4rem 0.75rem;
}

.issue-title {
  font-size: 0.94rem;
  font-weight: 650;
  color: inherit;
}

a.issue-title:hover {
  color: var(--nj-accent-hi);
  text-decoration: underline;
}

.rule-pill {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.16rem 0.52rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--nj-warn) 14%, transparent);
  color: var(--nj-warn);
  white-space: nowrap;
}

.issue-scope {
  font-size: 0.85rem;
  color: var(--nj-muted);
}

.issue-path {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.78rem;
  color: var(--nj-muted);
}

.empty-msg {
  padding: 1.5rem;
  text-align: center;
  border-radius: 12px;
  border: 1px dashed var(--nj-border-strong);
  font-size: 0.9rem;
  color: var(--nj-muted);
}

@media (max-width: 600px) {
  .metric-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .metric-card:last-child {
    grid-column: 1 / -1;
  }
}
</style>
