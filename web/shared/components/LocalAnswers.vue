<script setup lang="ts">
import { computed, ref } from "vue";
import { answer, type Knowledge } from "./learning";
import { getDocsRuntime, resolveDocUrl, type DocsRuntime } from "./runtime";

const props = defineProps<{ runtime?: DocsRuntime }>();
const rt = computed(() => props.runtime ?? getDocsRuntime());
const url = (path: string) => resolveDocUrl(path, rt.value);

const input = ref("");
const asked = ref("");
const busy = ref(false);
const error = ref(false);
const results = ref<ReturnType<typeof answer>>([]);
const prompts = [
  "撤销分享链接后还能读取吗",
  "缓存击穿怎么处理",
  "什么是虚拟内存",
  "什么是 KV Cache",
];
let index: Knowledge[] | undefined;

async function ask(query: string) {
  if (!query.trim() || busy.value) return;
  input.value = asked.value = query.trim();
  error.value = false;
  busy.value = true;
  try {
    if (!index) {
      index = await rt.value.loadKnowledge();
    }
    results.value = answer(index, asked.value);
  } catch {
    error.value = true;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <section class="panel-card not-content" aria-label="站内问答">
    <div class="ask-head">
      <h2 class="section-title">在笔记里找答案</h2>
      <p class="section-desc">
        问题只在浏览器里处理。打开问答后首次提问加载本站索引，按标题与段落匹配原文，不调用外部模型。
      </p>
    </div>

    <form class="ask-form" @submit.prevent="ask(input)">
      <input
        v-model="input"
        type="search"
        class="ask-input"
        aria-label="输入问题"
        placeholder="输入一个具体问题，例如：缓存击穿怎么处理"
        maxlength="120"
      />
      <button type="submit" class="nj-btn nj-btn-primary ask-submit" :disabled="!input.trim() || busy">
        {{ busy ? "检索中…" : "查找答案" }}
      </button>
    </form>

    <div class="prompt-row" aria-label="推荐问题">
      <span class="prompt-label">试试提问</span>
      <button v-for="p in prompts" :key="p" type="button" class="nj-chip" @click="ask(p)">
        {{ p }}
      </button>
    </div>

    <div aria-live="polite" class="results-area">
      <div v-if="busy" class="state-box">正在加载索引并匹配原文来源…</div>
      <div v-else-if="error" class="state-box is-error" role="alert">
        索引加载失败，请刷新页面后重试。
      </div>
      <template v-else-if="asked">
        <div v-if="!results.length" class="state-box">
          没有找到足够相关的原文。试试更具体的术语或题号。
        </div>
        <div v-else class="ref-list">
          <article v-for="(hit, i) in results" :key="hit.path" class="ref-card">
            <div class="ref-head">
              <span class="rank-badge" :class="{ 'is-top': i === 0 }">
                {{ i === 0 ? "最相关原文" : "补充阅读 · " + (i + 1) }}
              </span>
              <a
                class="ref-link"
                :href="url(hit.path) + (hit.anchor ? '#' + encodeURIComponent(hit.anchor) : '')"
              >
                <span>{{ hit.title }}{{ hit.heading ? " / " + hit.heading : "" }}</span>
                <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M5 11 11 5M6.5 5H11v4.5" />
                </svg>
              </a>
            </div>
            <p class="ref-text">{{ hit.text }}</p>
          </article>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.ask-head {
  display: flex;
  flex-direction: column;
  gap: 0.28rem;
}

.ask-form {
  display: flex;
  align-items: stretch;
  gap: 0.65rem;
}

.ask-input {
  flex: 1 1 16rem;
  min-width: 0;
  min-height: 2.65rem;
}

.ask-submit {
  flex-shrink: 0;
  min-height: 2.65rem;
  padding-inline: 1.25rem;
}

.prompt-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.prompt-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--nj-muted);
  margin-inline-end: 0.15rem;
}

.state-box {
  padding: 1rem 1.15rem;
  border-radius: 12px;
  border: 1px dashed var(--nj-border-strong);
  background: var(--nj-surface-2);
  font-size: 0.9rem;
  color: var(--nj-muted);
}

.state-box.is-error {
  border-color: color-mix(in srgb, var(--nj-err) 45%, transparent);
  color: var(--nj-err);
}

.ref-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.ref-card {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 1.05rem 1.15rem;
  border-radius: 12px;
  border: 1px solid var(--nj-border);
  background: var(--nj-surface-2);
}

.ref-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.45rem 0.9rem;
}

.rank-badge {
  font-size: 0.74rem;
  font-weight: 700;
  padding: 0.18rem 0.55rem;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 9%, transparent);
  color: var(--nj-muted);
}

.rank-badge.is-top {
  background: var(--nj-wash-strong);
  color: var(--nj-accent-hi);
}

.ref-link {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--nj-accent-hi);
}

.ref-link:hover {
  text-decoration: underline;
}

.ref-text {
  font-size: 0.92rem;
  line-height: 1.68;
}

@media (max-width: 560px) {
  .ask-form {
    flex-direction: column;
  }
  .ask-submit {
    width: 100%;
  }
}
</style>
