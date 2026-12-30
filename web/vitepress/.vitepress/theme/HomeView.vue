<script setup lang="ts">
import {
  formatRendererUrl,
  HOME_ACTIONS,
  HOME_SECTIONS,
  RENDERERS,
  SITE_DESCRIPTION,
  SITE_TITLE,
} from "../../../shared/site-meta";
import { renderCustomIconSvg } from "../../../shared/icons";

const renderer = { base: "/docs/vitepress/", urlStyle: "html" as const };
const href = (link: string) => formatRendererUrl(link, renderer);
const iconSvg = (name: string, size = 17) => renderCustomIconSvg(name, size);
</script>

<template>
  <div class="vp-custom-home">
    <section class="hero-block">
      <img class="hero-logo" :src="href('/logo.svg')" alt="文档库图标" width="92" height="92" />
      <h1>{{ SITE_TITLE }}</h1>
      <p class="tagline">{{ SITE_DESCRIPTION }} · VitePress 渲染版本</p>
      <div class="actions">
        <a
          v-for="act in HOME_ACTIONS"
          :key="act.text"
          :href="act.external ? act.link : href(act.link)"
          :target="act.external ? '_blank' : undefined"
          :rel="act.external ? 'noopener noreferrer' : undefined"
          class="action-btn"
          :class="{ primary: act.primary }"
        >
          <span class="btn-icon" v-html="iconSvg(act.icon, 16)" />
          <span>{{ act.text }}</span>
        </a>
      </div>
      <div class="renderers-bar" aria-label="多框架渲染版本对照">
        <span class="renderers-label">渲染版本对照：</span>
        <a
          v-for="r in RENDERERS"
          :key="r.id"
          :href="r.base"
          rel="external"
          class="renderer-pill"
          :class="{ active: r.id === 'vitepress' }"
          :title="r.description"
        >
          <strong>{{ r.shortLabel }}</strong>
          <small>{{ r.id === "vitepress" ? "当前版本" : r.base === "/docs/" ? "默认主站" : r.base.replace("/docs", "") }}</small>
        </a>
      </div>
    </section>

    <section
      v-for="(group, idx) in HOME_SECTIONS"
      :key="group.header"
      class="group-section"
      :class="{ reverse: idx % 2 === 1 }"
    >
      <div class="group-visual">
        <img
          :src="href(group.illustration)"
          :alt="group.illustrationAlt"
          width="480"
          height="300"
          :loading="idx === 0 ? 'eager' : 'lazy'"
          decoding="async"
        />
      </div>
      <div class="group-body">
        <header class="group-head">
          <span class="group-icon" v-html="iconSvg(group.icon, 20)" />
          <div>
            <h2>{{ group.header }}</h2>
            <p v-if="group.description">{{ group.description }}</p>
          </div>
        </header>
        <div class="card-grid">
          <a v-for="item in group.items" :key="item.title" :href="href(item.link)" class="card">
            <div class="card-top">
              <span class="card-icon" v-html="iconSvg(item.icon, 17)" />
              <strong>{{ item.title }}</strong>
            </div>
            <p v-if="item.description">{{ item.description }}</p>
          </a>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.vp-custom-home {
  max-width: 1140px;
  margin: 0 auto;
  padding: 2rem 1.5rem 4rem;
}
.hero-block {
  text-align: center;
  padding: 2.5rem 1.5rem 2.4rem;
  border-radius: 22px;
  border: 1px solid var(--vp-c-divider);
  background-image: var(--nj-hero-bg);
  background-size: cover;
  background-position: center;
}
.hero-logo {
  margin: 0 auto 1rem;
  display: block;
  filter: drop-shadow(0 10px 24px rgba(15, 118, 110, 0.25));
}
.hero-block h1 {
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  margin: 0;
  line-height: 1.2;
}
.tagline {
  margin: 0.7rem auto 1.45rem;
  font-size: 1.06rem;
  color: var(--vp-c-text-2);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.65rem;
}
.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 1.12rem;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: color-mix(in srgb, var(--vp-c-bg) 82%, transparent);
  font-weight: 600;
  font-size: 0.92rem;
  color: var(--vp-c-text-1);
  text-decoration: none;
  transition: border-color 0.15s ease, color 0.15s ease, transform 0.15s ease;
}
.action-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  transform: translateY(-1px);
}
.action-btn.primary {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: #fff;
}
.action-btn.primary:hover {
  background: var(--vp-c-brand-2);
  color: #fff;
}
.btn-icon,
.card-icon {
  display: inline-flex;
  align-items: center;
}
.renderers-bar {
  margin-top: 1.4rem;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.84rem;
}
.renderers-label {
  color: var(--vp-c-text-2);
}
.renderer-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.65rem;
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  background: color-mix(in srgb, var(--vp-c-bg) 78%, transparent);
  color: var(--vp-c-text-1);
  text-decoration: none;
}
.renderer-pill:hover,
.renderer-pill.active {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}
.renderer-pill small {
  color: var(--vp-c-text-2);
}
.group-section {
  margin-top: 3rem;
  padding-top: 2.2rem;
  border-top: 1px solid var(--vp-c-divider);
  display: grid;
  grid-template-columns: minmax(260px, 400px) 1fr;
  gap: 2rem;
  align-items: center;
}
.group-section.reverse {
  grid-template-columns: 1fr minmax(260px, 400px);
}
.group-section.reverse .group-visual {
  order: 2;
}
.group-visual img {
  width: 100%;
  height: auto;
  display: block;
  border-radius: 18px;
  box-shadow: 0 14px 36px rgba(2, 6, 23, 0.2);
}
.group-head {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  margin-bottom: 1.05rem;
}
.group-icon {
  flex-shrink: 0;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  border: 1px solid color-mix(in srgb, var(--vp-c-brand-1) 28%, transparent);
}
.group-head h2 {
  font-size: 1.35rem;
  font-weight: 700;
  margin: 0 0 0.25rem;
  line-height: 1.3;
}
.group-head p {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 0.92rem;
}
.card-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.8rem;
}
.card {
  display: block;
  padding: 0.95rem 1.05rem;
  border-radius: 12px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  text-decoration: none;
  color: inherit;
  transition: border-color 0.15s ease, transform 0.15s ease;
}
.card:hover {
  border-color: var(--vp-c-brand-1);
  transform: translateY(-2px);
}
.card-top {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.35rem;
}
.card-icon {
  color: var(--vp-c-brand-1);
  flex-shrink: 0;
}
.card strong {
  font-size: 0.96rem;
  color: var(--vp-c-text-1);
}
.card p {
  margin: 0;
  font-size: 0.85rem;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}
@media (max-width: 860px) {
  .group-section,
  .group-section.reverse {
    grid-template-columns: 1fr;
    gap: 1.25rem;
  }
  .group-section.reverse .group-visual {
    order: 0;
  }
  .group-visual img {
    max-width: 480px;
    margin: 0 auto;
  }
}
@media (max-width: 540px) {
  .card-grid {
    grid-template-columns: 1fr;
  }
}
</style>
