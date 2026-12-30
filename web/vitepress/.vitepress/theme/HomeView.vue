<script setup lang="ts">
import {
  formatRendererUrl,
  HOME_ACTIONS,
  HOME_SECTIONS,
  SITE_DESCRIPTION,
  SITE_TITLE,
} from "../../../shared/site-meta";

const renderer = { base: "/docs/vitepress/", urlStyle: "html" as const };
const href = (link: string) => formatRendererUrl(link, renderer);
</script>

<template>
  <div class="vp-custom-home">
    <section class="hero-block">
      <img class="hero-logo" :src="href('/logo.svg')" alt="文档库图标" width="84" height="84" />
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
          {{ act.text }}
        </a>
      </div>
    </section>

    <section v-for="group in HOME_SECTIONS" :key="group.header" class="group-section">
      <header class="group-head">
        <h2>{{ group.header }}</h2>
        <p v-if="group.description">{{ group.description }}</p>
      </header>
      <div class="card-grid">
        <a v-for="item in group.items" :key="item.title" :href="href(item.link)" class="card">
          <strong>{{ item.title }}</strong>
          <p v-if="item.description">{{ item.description }}</p>
        </a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.vp-custom-home {
  max-width: 1120px;
  margin: 0 auto;
  padding: 2.5rem 1.5rem 4rem;
}
.hero-block {
  text-align: center;
  padding: 1.5rem 0 2.5rem;
  border-bottom: 1px solid var(--vp-c-divider);
}
.hero-logo {
  margin: 0 auto 1rem;
  display: block;
}
.hero-block h1 {
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  margin: 0;
  line-height: 1.2;
}
.tagline {
  margin: 0.75rem auto 1.5rem;
  font-size: 1.08rem;
  color: var(--vp-c-text-2);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.7rem;
}
.action-btn {
  display: inline-flex;
  align-items: center;
  padding: 0.55rem 1.15rem;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  font-weight: 600;
  font-size: 0.94rem;
  color: var(--vp-c-text-1);
  text-decoration: none;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.action-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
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
.group-section {
  margin-top: 2.5rem;
}
.group-head h2 {
  font-size: 1.35rem;
  font-weight: 700;
  margin: 0 0 0.35rem;
}
.group-head p {
  margin: 0 0 1rem;
  color: var(--vp-c-text-2);
  font-size: 0.94rem;
}
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 0.9rem;
}
.card {
  display: block;
  padding: 1.1rem 1.2rem;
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
.card strong {
  display: block;
  font-size: 1rem;
  margin-bottom: 0.35rem;
  color: var(--vp-c-text-1);
}
.card p {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}
</style>
