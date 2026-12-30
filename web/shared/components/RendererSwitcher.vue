<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { RENDERERS, stripRendererBase, type RendererId } from "../site-meta";
import { getDocsRuntime, resolveRendererSwitchUrl } from "./runtime";

const props = defineProps<{
  renderer?: RendererId;
  logicalPath?: string;
}>();

const open = ref(false);
const root = ref<HTMLElement | null>(null);
const runtime = getDocsRuntime();
const activeId = computed<RendererId>(() => props.renderer ?? runtime.renderer);
const active = computed(() => RENDERERS.find((r) => r.id === activeId.value) || RENDERERS[0]);

const currentLogical = computed(() => {
  if (props.logicalPath) return props.logicalPath;
  const fromRuntime = runtime.getCurrentLogicalPath?.();
  if (fromRuntime) return fromRuntime;
  if (typeof window !== "undefined") {
    return stripRendererBase(window.location.pathname, runtime.base);
  }
  return "/";
});

const items = computed(() =>
  RENDERERS.map((r) => ({
    ...r,
    active: r.id === activeId.value,
    href: resolveRendererSwitchUrl(currentLogical.value, r.id),
  })),
);

function onItemClick(event: MouseEvent, item: { href: string; active: boolean }) {
  open.value = false;
  if (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  ) {
    return;
  }
  event.preventDefault();
  if (!item.active && typeof window !== "undefined") {
    window.location.assign(item.href);
  }
}

function onDocumentClick(event: MouseEvent) {
  if (root.value && !root.value.contains(event.target as Node)) {
    open.value = false;
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") open.value = false;
}

onMounted(() => {
  document.addEventListener("click", onDocumentClick);
  document.addEventListener("keydown", onKeydown);
});

onUnmounted(() => {
  document.removeEventListener("click", onDocumentClick);
  document.removeEventListener("keydown", onKeydown);
});
</script>

<template>
  <div ref="root" class="rs-wrap">
    <button
      type="button"
      class="rs-trigger"
      :aria-expanded="open"
      aria-haspopup="menu"
      aria-label="切换文档渲染版本"
      @click="open = !open"
    >
      <span class="rs-badge">{{ active.shortLabel }}</span>
      <span class="rs-caret" aria-hidden="true">▾</span>
    </button>
    <div v-if="open" class="rs-menu" role="menu" aria-label="渲染版本列表">
      <a
        v-for="item in items"
        :key="item.id"
        :href="item.href"
        rel="external"
        role="menuitemradio"
        :aria-checked="item.active"
        class="rs-item"
        :class="{ 'is-active': item.active }"
        @click="onItemClick($event, item)"
      >
        <span class="rs-item-top">
          <strong>{{ item.label }}</strong>
          <em v-if="item.active">当前</em>
        </span>
        <small>{{ item.description }}</small>
      </a>
    </div>
  </div>
</template>

<style scoped>
.rs-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  font-size: 0.85rem;
}
.rs-trigger {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.28rem 0.65rem;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
  background: color-mix(in srgb, var(--sl-color-accent, var(--vp-c-brand-1, var(--vp-c-accent, #16a085))) 10%, transparent);
  color: inherit;
  font: inherit;
  font-weight: 600;
  line-height: 1.3;
  cursor: pointer;
  white-space: nowrap;
}
.rs-trigger:hover {
  border-color: var(--sl-color-accent, var(--vp-c-brand-1, var(--vp-c-accent, #16a085)));
}
.rs-caret {
  font-size: 0.72em;
  opacity: 0.75;
}
.rs-menu {
  position: absolute;
  top: calc(100% + 0.45rem);
  right: 0;
  z-index: 200;
  min-width: 15.5rem;
  padding: 0.35rem;
  border-radius: 12px;
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  background: var(--sl-color-bg-nav, var(--vp-c-bg-elv, var(--vp-c-bg, #ffffff)));
  color: var(--sl-color-text, var(--vp-c-text-1, var(--vp-c-text, #1f2937)));
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.16);
  display: grid;
  gap: 0.2rem;
}
.rs-item {
  display: block;
  padding: 0.55rem 0.7rem;
  border-radius: 8px;
  text-decoration: none !important;
  color: inherit !important;
  transition: background-color 0.15s ease;
}
.rs-item:hover,
.rs-item.is-active {
  background: color-mix(
    in srgb,
    var(--sl-color-accent, var(--vp-c-brand-1, var(--vp-c-accent, #16a085))) 12%,
    transparent
  );
}
.rs-item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.rs-item-top strong {
  font-size: 0.88rem;
}
.rs-item-top em {
  font-style: normal;
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--sl-color-accent, var(--vp-c-brand-1, var(--vp-c-accent, #16a085)));
}
.rs-item small {
  display: block;
  margin-top: 0.2rem;
  font-size: 0.76rem;
  opacity: 0.78;
  line-height: 1.35;
}
</style>
