<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import type { SoftwareApp } from '../types'
import { assetUrl } from '../utils/format'
import DownloadAction from './DownloadAction.vue'

const props = defineProps<{
  app: SoftwareApp
  categoryName?: string
}>()

const download = computed(() => props.app.download)
const iconUrl = computed(() => (props.app.icon ? assetUrl(props.app.icon) : ''))
</script>

<template>
  <article class="app-card">
    <div class="card-top">
      <div class="card-icon">
        <img v-if="iconUrl" :src="iconUrl" :alt="`${app.name} 图标`" width="52" height="52" loading="lazy" />
        <span v-else class="icon-fallback">{{ app.name.slice(0, 1) }}</span>
      </div>
      <div class="card-heading">
        <div class="card-title-row">
          <RouterLink :to="`/app/${app.id}`" class="card-name">{{ app.name }}</RouterLink>
        </div>
        <div class="card-sub">
          <span v-if="categoryName">{{ categoryName }}</span>
          <span v-if="download?.version">v{{ download.version }}</span>
          <span v-if="download?.updatedAt">更新于 {{ download.updatedAt }}</span>
        </div>
      </div>
    </div>

    <p class="card-summary">{{ app.summary }}</p>

    <div class="card-actions">
      <DownloadAction v-if="download" :item="download" variant="compact" />
      <RouterLink :to="`/app/${app.id}`" class="btn btn-outline btn-sm card-more">
        详情与教程
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </RouterLink>
    </div>
  </article>
</template>

<style scoped>
.app-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow-xs);
  transition: transform var(--t-mid) var(--ease), box-shadow var(--t-mid) var(--ease), border-color var(--t-mid) var(--ease);
}

.app-card:hover {
  transform: translateY(-2px);
  border-color: var(--line-strong);
  box-shadow: var(--shadow-sm);
}

.card-top {
  display: flex;
  align-items: center;
  gap: 14px;
}

.card-icon {
  flex: none;
  width: 56px;
  height: 56px;
  border-radius: 13px;
  background: #E8EFF8;
  border: 1px solid var(--line-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.card-icon img {
  width: 40px;
  height: 40px;
  object-fit: contain;
}

.icon-fallback {
  font-size: 24px;
  font-weight: 800;
  color: var(--world);
}

.card-heading {
  min-width: 0;
  flex: 1;
}

.card-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.card-name {
  font-size: 17px;
  font-weight: 700;
  color: var(--ink);
  line-height: 1.3;
}

.card-name:hover {
  color: var(--world);
}

.card-sub {
  margin-top: 4px;
  display: flex;
  flex-wrap: wrap;
  gap: 2px 10px;
  font-size: 12px;
  color: var(--ink-mute);
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}


.card-summary {
  font-size: 13.5px;
  color: var(--ink-soft);
  line-height: 1.65;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 44px;
}

.card-actions {
  margin-top: auto;
  display: flex;
  gap: 8px;
  padding-top: 4px;
}

.card-more {
  flex: none;
}
</style>