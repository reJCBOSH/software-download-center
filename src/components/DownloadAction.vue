<script setup lang="ts">
import { computed } from 'vue'
import type { DownloadItem } from '../types'
import {
  assetUrl,
  downloadButtonText,
  downloadHint,
  fileExt,
  fileName,
  formatSize,
  kindBadge,
} from '../utils/format'

const props = withDefaults(
  defineProps<{
    item: DownloadItem
    /** compact 用于卡片；full 用于详情页下载面板 */
    variant?: 'compact' | 'full'
  }>(),
  { variant: 'compact' },
)

const href = computed(() => assetUrl(props.item.file))
const name = computed(() => fileName(props.item.file))
const ext = computed(() => fileExt(props.item.file).toUpperCase())
const buttonText = computed(() => downloadButtonText(props.item))
const hint = computed(() => downloadHint(props.item))
const badge = computed(() => kindBadge(props.item))
const sizeText = computed(() => formatSize(props.item.sizeBytes))
const isArchiveLike = computed(() => badge.value !== '安装包')
</script>

<template>
  <!-- 卡片内紧凑按钮 -->
  <a
    v-if="variant === 'compact'"
    class="btn btn-primary btn-sm dl-compact"
    :href="href"
    :download="name"
    :title="`${item.label}（${sizeText || ext}）`"
  >
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3v11m0 0l-4.2-4.2M12 14l4.2-4.2M4.5 17.5v1.8c0 .7.5 1.2 1.2 1.2h12.6c.7 0 1.2-.5 1.2-1.2v-1.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
    {{ buttonText }}
  </a>

  <!-- 详情页完整下载面板 -->
  <div v-else class="dl-full" :class="{ 'is-archive': isArchiveLike }">
    <div class="dl-head">
      <div class="dl-title">
        <span class="dl-kind" :class="{ archive: isArchiveLike }">{{ badge }}</span>
        <strong>{{ item.label }}</strong>
      </div>
      <div class="dl-meta">
        <span>文件名 {{ name }}</span>
        <span v-if="item.version">版本 {{ item.version }}</span>
        <span v-if="sizeText">大小 {{ sizeText }}</span>
        <span v-if="item.updatedAt">更新于 {{ item.updatedAt }}</span>
        <span>格式 {{ ext }}</span>
      </div>
    </div>

    <a class="btn btn-primary btn-lg dl-btn" :href="href" :download="name">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 3v11m0 0l-4.2-4.2M12 14l4.2-4.2M4.5 17.5v1.8c0 .7.5 1.2 1.2 1.2h12.6c.7 0 1.2-.5 1.2-1.2v-1.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      {{ buttonText }}
    </a>

    <p class="dl-hint">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8" />
        <path d="M12 10.8v5.4M12 7.6v.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
      {{ hint }}
    </p>
  </div>
</template>

<style scoped>
.dl-compact {
  flex: 1;
  min-width: 0;
}

.dl-full {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--radius);
}

.dl-full + .dl-full {
  margin-top: 12px;
}

.dl-head {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dl-title {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 15px;
  color: var(--navy-900);
}

.dl-kind {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  background: var(--navy-50);
  color: var(--navy-700);
}

.dl-kind.archive {
  background: var(--paper-deep);
  color: var(--ink-soft);
}

.dl-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  font-size: 12.5px;
  color: var(--ink-mute);
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.dl-btn {
  width: 100%;
}

.dl-hint {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: 13px;
  color: var(--ink-soft);
  line-height: 1.55;
}

.dl-hint svg {
  flex: none;
  margin-top: 2px;
  color: var(--world);
}
</style>