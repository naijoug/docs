<script setup lang="ts">
import { computed } from "vue";
import DefaultTheme from "vitepress/theme";
import { useData } from "vitepress";
import { fileToLogicalPath } from "../../../shared/site-meta";
import ReadingActions from "../../../shared/components/ReadingActions.vue";
import HomeView from "./HomeView.vue";

const { Layout } = DefaultTheme;
const { page, frontmatter } = useData();

const logicalPath = computed(() =>
  page.value.filePath ? fileToLogicalPath(page.value.filePath) : "/",
);
const isHome = computed(() => frontmatter.value.home === true || page.value.filePath === "README.md");
</script>

<template>
  <Layout>
    <template v-if="isHome" #page-top>
      <HomeView />
    </template>
    <template #doc-after>
      <ReadingActions :current-path="logicalPath" />
    </template>
  </Layout>
</template>
