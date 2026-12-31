<script setup lang="ts">
import { computed } from 'vue'
import type { TutorialItem } from '../types'
import { assetUrl, fileName } from '../utils/format'

const props = defineProps<{ tutorial?: TutorialItem | null; heading?: string }>()

const src = computed(() => (props.tutorial ? assetUrl(props.tutorial.src) : ''))
const fname = computed(() => (props.tutorial ? fileName(props.tutorial.src) : ''))
const label = computed(() => props.heading || '使用教程')
// 浏览器内置 PDF 阅读器：隐藏自带的缩略图/下载工具栏干扰，保留翻页与缩放
const pdfSrc = computed(() => `${src.value}#toolbar=1&navpanes=0&view=FitH`)
</script>

<template>
  <div class="tutorial">
    <div class="tutorial-head">
      <span class="bar" aria-hidden="true"></span>
      <h2 v-if="heading">{{ heading }}</h2>
      <div v-if="tutorial" class="tutorial-actions">
        <a class="btn btn-outline btn-sm" :href="src" target="_blank" rel="noopener">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M14 4h6v6M20 4l-8.5 8.5M10 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          新窗口打开
        </a>
        <a class="btn btn-outline btn-sm" :href="src" :download="fname">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 3v11m0 0l-4.2-4.2M12 14l4.2-4.2M4.5 17.5v1.8c0 .7.5 1.2 1.2 1.2h12.6c.7 0 1.2-.5 1.2-1.2v-1.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          下载 PDF
        </a>
      </div>
    </div>

    <!-- PDF 内嵌预览 -->
    <div v-if="tutorial" class="pdf-wrap">
      <iframe :src="pdfSrc" :title="label" class="pdf-frame" loading="lazy"></iframe>
    </div>
    <div v-else class="tutorial-empty" role="status">暂无使用教程</div>
  </div>
</template>

<style scoped>
.tutorial-head {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: nowrap;
  margin-bottom: 14px;
}

.bar {
  flex: none;
  width: 4px;
  height: 18px;
  border-radius: 2px;
  background: var(--world);
}

.tutorial-head h2 {
  flex: none;
  font-size: 20px;
  font-weight: 700;
  color: var(--ink);
  line-height: 1.4;
}

.tutorial-actions {
  display: flex;
  gap: 8px;
  flex: none;
  flex-wrap: nowrap;
  margin-left: auto;
}

.pdf-wrap {
  border-radius: var(--radius);
  overflow: hidden;
  border: 1px solid var(--line);
  background: var(--paper);
}

.tutorial-empty {
  min-height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed var(--line);
  border-radius: var(--radius);
  background: var(--paper);
  color: var(--ink-mute);
  font-size: 14px;
}

.pdf-frame {
  display: block;
  width: 100%;
  height: min(78vh, 860px);
  min-height: 520px;
  border: 0;
  background: #525659;
}

@media (max-width: 640px) {
  .tutorial-head {
    gap: 7px;
    margin-bottom: 10px;
  }
  .tutorial-head h2 {
    font-size: 17px;
  }
  .tutorial-actions {
    gap: 6px;
  }
  .pdf-frame {
    min-height: 420px;
    height: 70vh;
  }
}
</style>