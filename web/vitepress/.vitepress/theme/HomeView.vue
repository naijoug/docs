<script setup lang="ts">
import { computed, ref } from "vue";
import health from "virtual:docs-health";
import practice from "virtual:docs-practice";
import {
  formatRendererUrl,
  HOME_ACTIONS,
  HOME_SECTIONS,
  SITE_DESCRIPTION,
  SITE_TITLE,
} from "../../../shared/site-meta";
import { renderCustomIconSvg } from "../../../shared/icons";

const renderer = { base: "/docs/vitepress/", urlStyle: "html" as const };
const href = (link: string) => formatRendererUrl(link, renderer);
const iconSvg = (name: string, size = 18) => renderCustomIconSvg(name, size);

const activeTab = ref(0);
const currentGroup = computed(() => HOME_SECTIONS[activeTab.value]);

const featureHighlights = [
  {
    icon: "compass",
    title: `${health.pages} 篇结构化文档`,
    desc: "覆盖算法、系统、前后端与 AI 工程，支持站内中文分词检索与阅读进度追踪。",
    link: "/guide.html",
  },
  {
    icon: "terminal",
    title: `${practice.length} 道可筛选刷题训练`,
    desc: "按方法、批次与难度筛选 LeetCode 题库，自动记录错题并按间隔曲线安排复习。",
    link: "/leetcode/training.html",
  },
  {
    icon: "spark",
    title: "交互式学习中心与实验",
    desc: "内嵌二分查找分步演示、滑动窗口单调队列实验与离线原文问答引擎。",
    link: "/learn.html",
  },
];
</script>

<template>
  <div class="vp-native-home">
    <!-- Iconic Vite / VitePress Split Hero with Gradient Title & Luminous Logo Aura -->
    <section class="vp-hero-wrap">
      <div class="vp-hero-main">
        <span class="vp-kicker">PERSONAL TECH KNOWLEDGE BASE</span>
        <h1 class="vp-hero-name">{{ SITE_TITLE }}</h1>
        <p class="vp-hero-text">面向工程实践与算法演练的中文知识库</p>
        <p class="vp-hero-tagline">
          {{ SITE_DESCRIPTION }} · 以清晰目录、多语言代码对照与可运行实验串联计算机基础、系统设计与 AI 工程。
        </p>
        <div class="vp-hero-actions">
          <a
            v-for="act in HOME_ACTIONS"
            :key="act.text"
            :href="act.external ? act.link : href(act.link)"
            :target="act.external ? '_blank' : undefined"
            :rel="act.external ? 'noopener noreferrer' : undefined"
            class="vp-btn"
            :class="{ brand: act.primary }"
          >
            <span class="icon-wrap" v-html="iconSvg(act.icon, 16)" />
            <span>{{ act.text }}</span>
          </a>
        </div>
      </div>

      <div class="vp-hero-image">
        <div class="vp-image-bg" aria-hidden="true"></div>
        <img :src="href('/logo.svg')" alt="0x00 图标" width="210" height="210" class="vp-logo-img" />
      </div>
    </section>

    <!-- VitePress Signature 3-Column Feature Strip -->
    <section class="vp-features-strip" aria-label="核心特性">
      <a v-for="feat in featureHighlights" :key="feat.title" :href="href(feat.link)" class="vp-feat-box">
        <span class="vp-feat-icon" v-html="iconSvg(feat.icon, 22)" />
        <h2>{{ feat.title }}</h2>
        <p>{{ feat.desc }}</p>
      </a>
    </section>

    <!-- Interactive Vue 3 Domain Explorer (VitePress-native interactive showcase) -->
    <section class="vp-explorer" aria-label="交互式知识领域浏览器">
      <header class="vp-explorer-head">
        <div>
          <h2>按领域探索知识库</h2>
          <p>切换下方标签快速浏览对应专题架构图与核心入口</p>
        </div>
        <div class="vp-tabs" role="tablist" aria-label="知识领域标签">
          <button
            v-for="(group, idx) in HOME_SECTIONS"
            :key="group.header"
            type="button"
            role="tab"
            :aria-selected="activeTab === idx"
            class="vp-tab"
            :class="{ active: activeTab === idx }"
            @click="activeTab = idx"
          >
            <span class="icon-wrap" v-html="iconSvg(group.icon, 15)" />
            <span>{{ group.header }}</span>
          </button>
        </div>
      </header>

      <div class="vp-explorer-panel" role="tabpanel">
        <div class="panel-visual">
          <img
            :key="currentGroup.illustration"
            :src="href(currentGroup.illustration)"
            :alt="currentGroup.illustrationAlt"
            width="480"
            height="300"
          />
          <p class="panel-caption">{{ currentGroup.description }}</p>
        </div>

        <div class="panel-cards">
          <a v-for="item in currentGroup.items" :key="item.title" :href="href(item.link)" class="panel-card">
            <div class="panel-card-head">
              <span class="panel-card-icon" v-html="iconSvg(item.icon, 18)" />
              <strong>{{ item.title }}</strong>
              <span class="panel-arrow" aria-hidden="true">→</span>
            </div>
            <p v-if="item.description">{{ item.description }}</p>
          </a>
        </div>
      </div>
    </section>

    <!-- Compact All-Domains Directory Matrix (ensures every section & card is always 1-click reachable & SSR-rendered) -->
    <section class="vp-directory" aria-label="全部分区直达">
      <div class="vp-dir-grid">
        <div v-for="group in HOME_SECTIONS" :key="group.header" class="vp-dir-col">
          <h3>
            <span class="icon-wrap" v-html="iconSvg(group.icon, 16)" />
            <span>{{ group.header }}</span>
          </h3>
          <ul>
            <li v-for="item in group.items" :key="item.link">
              <a :href="href(item.link)">{{ item.title }}</a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.vp-native-home {
  max-width: 1152px;
  margin: 0 auto;
  padding: 2.5rem 1.5rem 4.5rem;
}

/* Iconic Vite Split Hero */
.vp-hero-wrap {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(240px, 0.85fr);
  gap: 2.5rem;
  align-items: center;
  padding: 1.5rem 0 3.2rem;
}

.vp-kicker {
  display: inline-block;
  margin-bottom: 0.75rem;
  font-family: var(--vp-font-family-mono);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--vp-c-brand-1);
}

.vp-hero-name {
  margin: 0;
  font-size: clamp(2.5rem, 5vw, 3.6rem);
  font-weight: 850;
  line-height: 1.1;
  letter-spacing: -0.03em;
  background: linear-gradient(120deg, #38bdf8 10%, #646cff 52%, #a855f7 95%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.vp-hero-text {
  margin: 0.55rem 0 0;
  font-size: clamp(1.45rem, 2.8vw, 2.1rem);
  font-weight: 750;
  line-height: 1.28;
  letter-spacing: -0.02em;
  color: var(--vp-c-text-1);
}

.vp-hero-tagline {
  margin: 1rem 0 0;
  max-width: 54ch;
  font-size: 1.02rem;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.vp-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-top: 1.6rem;
}

.vp-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 1.2rem;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  transition: border-color 0.15s ease, color 0.15s ease, transform 0.15s ease, background-color 0.15s ease;
}

.vp-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  transform: translateY(-1px);
}

.vp-btn.brand {
  background: linear-gradient(120deg, #5b63f6, #41b8ff);
  border-color: transparent;
  color: #fff;
  box-shadow: 0 8px 24px rgba(100, 108, 255, 0.3);
}

.vp-btn.brand:hover {
  filter: brightness(1.06);
  color: #fff;
}

.vp-hero-image {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 260px;
}

.vp-image-bg {
  position: absolute;
  width: 260px;
  height: 260px;
  border-radius: 50%;
  background: linear-gradient(-45deg, #41d1ff 30%, #646cff 60%, #bd34fe 90%);
  filter: blur(58px);
  opacity: 0.42;
}

.vp-logo-img {
  position: relative;
  z-index: 1;
  width: clamp(160px, 22vw, 215px);
  height: auto;
  filter: drop-shadow(0 20px 36px rgba(15, 23, 42, 0.32));
}

/* 3-Column Feature Strip */
.vp-features-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 0.5rem;
}

.vp-feat-box {
  display: block;
  padding: 1.35rem;
  border-radius: 14px;
  border: 1px solid var(--vp-c-bg-soft);
  background: var(--vp-c-bg-soft);
  text-decoration: none;
  color: inherit;
  transition: border-color 0.15s ease, transform 0.15s ease;
}

.vp-feat-box:hover {
  border-color: var(--vp-c-brand-1);
  transform: translateY(-2px);
}

.vp-feat-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-brand-1);
  margin-bottom: 0.9rem;
}

.vp-feat-box h2 {
  margin: 0 0 0.45rem;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.vp-feat-box p {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

/* Interactive Vue 3 Domain Explorer */
.vp-explorer {
  margin-top: 3rem;
  padding: 1.65rem;
  border-radius: 18px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}

.vp-explorer-head h2 {
  margin: 0 0 0.25rem;
  font-size: 1.3rem;
  font-weight: 750;
  color: var(--vp-c-text-1);
}

.vp-explorer-head p {
  margin: 0 0 1.15rem;
  font-size: 0.9rem;
  color: var(--vp-c-text-2);
}

.vp-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--vp-c-divider);
}

.vp-tab {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.88rem;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font: inherit;
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
}

.vp-tab:hover {
  color: var(--vp-c-text-1);
  border-color: var(--vp-c-brand-1);
}

.vp-tab.active {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: #fff;
}

.vp-explorer-panel {
  display: grid;
  grid-template-columns: minmax(260px, 420px) 1fr;
  gap: 1.5rem;
  align-items: center;
  padding-top: 1.35rem;
}

.panel-visual img {
  width: 100%;
  height: auto;
  display: block;
  border-radius: 14px;
  box-shadow: 0 12px 30px rgba(2, 6, 23, 0.18);
}

.panel-caption {
  margin: 0.7rem 0 0;
  font-size: 0.86rem;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.panel-cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.8rem;
}

.panel-card {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 1rem 1.05rem;
  border-radius: 12px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  text-decoration: none;
  color: inherit;
  transition: border-color 0.15s ease, transform 0.15s ease;
}

.panel-card:hover {
  border-color: var(--vp-c-brand-1);
  transform: translateY(-2px);
}

.panel-card-head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.panel-card-icon {
  display: inline-flex;
  color: var(--vp-c-brand-1);
  flex-shrink: 0;
}

.panel-card-head strong {
  font-size: 0.95rem;
  color: var(--vp-c-text-1);
}

.panel-arrow {
  margin-left: auto;
  color: var(--vp-c-text-3);
}

.panel-card:hover .panel-arrow {
  color: var(--vp-c-brand-1);
}

.panel-card p {
  margin: 0;
  font-size: 0.84rem;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}

/* Compact 6-Column Directory Matrix */
.vp-directory {
  margin-top: 2.5rem;
  padding-top: 2rem;
  border-top: 1px solid var(--vp-c-divider);
}

.vp-dir-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.5rem 2rem;
}

.vp-dir-col h3 {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  margin: 0 0 0.6rem;
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.vp-dir-col h3 .icon-wrap {
  color: var(--vp-c-brand-1);
}

.vp-dir-col ul {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 0.35rem;
}

.vp-dir-col a {
  font-size: 0.86rem;
  color: var(--vp-c-text-2);
  text-decoration: none;
  transition: color 0.15s ease;
}

.vp-dir-col a:hover {
  color: var(--vp-c-brand-1);
}

.icon-wrap {
  display: inline-flex;
  align-items: center;
}

@media (max-width: 900px) {
  .vp-hero-wrap {
    grid-template-columns: 1fr;
    text-align: center;
    gap: 1.5rem;
  }
  .vp-hero-image {
    order: -1;
    min-height: 190px;
  }
  .vp-hero-tagline {
    margin-inline: auto;
  }
  .vp-hero-actions {
    justify-content: center;
  }
  .vp-features-strip,
  .vp-explorer-panel,
  .vp-dir-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .panel-cards {
    grid-template-columns: 1fr;
  }
}
</style>
