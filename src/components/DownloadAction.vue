<script setup lang="ts">
import { computed } from 'vue'
import type { DownloadItem } from '../types'
import {
  assetUrl,
  downloadButtonText,
  downloadHint,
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
    :title="sizeText ? `${item.label}（${sizeText}）` : item.label"
  >
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3v11m0 0l-4.2-4.2M12 14l4.2-4.2M4.5 17.5v1.8c0 .7.5 1.2 1.2 1.2h12.6c.7 0 1.2-.5 1.2-1.2v-1.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
    {{ buttonText }}
  </a>

  <!-- 详情页下载区（嵌入顶部栏） -->
  <div v-else class="dl-full" :class="{ 'is-archive': isArchiveLike }">
    <div class="dl-head">
      <div class="dl-title">
        <span class="dl-kicker">下载</span>
        <span class="dl-kind" :class="{ archive: isArchiveLike }">{{ badge }}</span>
        <strong>{{ item.label }}</strong>
      </div>
      <div class="dl-meta">
        <span>文件名 {{ name }}</span>
        <span v-if="item.version">版本 {{ item.version }}</span>
        <span v-if="sizeText">大小 {{ sizeText }}</span>
        <span v-if="item.updatedAt">更新于 {{ item.updatedAt }}</span>
      </div>
      <p class="dl-hint">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8" />
          <path d="M12 10.8v5.4M12 7.6v.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
        {{ hint }}
      </p>
    </div>

    <a class="btn btn-primary btn-lg dl-btn" :href="href" :download="name">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 3v11m0 0l-4.2-4.2M12 14l4.2-4.2M4.5 17.5v1.8c0 .7.5 1.2 1.2 1.2h12.6c.7 0 1.2-.5 1.2-1.2v-1.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      {{ buttonText }}
    </a>
  </div>
</template>

<style scoped>
.dl-compact {
  flex: 1;
  min-width: 0;
}

.dl-full {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 28px;
  margin-top: 22px;
  padding: 21px 0 0;
  background: transparent;
  border: 0;
  border-top: 1px solid rgba(239, 244, 249, 0.18);
  border-radius: 0;
}

.dl-full + .dl-full {
  margin-top: 12px;
}

.dl-head {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0;
}

.dl-title {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
  font-size: 16.5px;
  color: #fff;
}

.dl-kicker {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #d6e2f2;
}

.dl-kicker::before {
  content: '';
  width: 3px;
  height: 13px;
  border-radius: 2px;
  background: #8fb3e8;
}

.dl-kind {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  background: rgba(239, 244, 249, 0.14);
  border: 1px solid rgba(239, 244, 249, 0.16);
  color: #e8eff8;
}

.dl-kind.archive {
  background: rgba(239, 244, 249, 0.1);
  color: #d6e2f2;
}

.dl-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  margin-top: 8px;
  font-size: 12.5px;
  color: rgba(214, 226, 242, 0.78);
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.dl-meta span + span::before {
  content: '·';
  margin-right: 12px;
  opacity: 0.4;
}

.dl-btn {
  flex: none;
  width: auto;
  min-width: 188px;
  height: 50px;
  padding: 0 26px;
  border-color: transparent;
  border-radius: 11px;
  background: #fff;
  color: var(--world);
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.02em;
  box-shadow: 0 8px 20px rgba(7, 22, 46, 0.22);
  transition: background-color var(--t-fast) var(--ease), transform var(--t-mid) var(--ease),
    box-shadow var(--t-mid) var(--ease);
}

.dl-btn:hover {
  background: #f2f7ff;
  border-color: transparent;
  color: var(--world-hover);
  transform: translateY(-1px);
  box-shadow: 0 12px 26px rgba(7, 22, 46, 0.28);
}

.dl-btn:active {
  background: #e8eff8;
  color: var(--world-press);
  transform: translateY(0);
}

.dl-hint {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin: 9px 0 0;
  font-size: 12.5px;
  color: rgba(239, 244, 249, 0.7);
  line-height: 1.55;
}

.dl-hint svg {
  flex: none;
  margin-top: 2px;
  color: #9DBBEA;
}

@media (max-width: 640px) {
  .dl-full {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
    margin-top: 18px;
    padding-top: 18px;
  }

  .dl-meta span + span::before {
    display: none;
  }

  .dl-btn {
    width: 100%;
    min-width: 0;
  }
}
</style>
