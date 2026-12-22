<script setup lang="ts">
import { computed, ref } from 'vue'
import type { TutorialItem } from '../types'
import { assetUrl, fileName } from '../utils/format'
import ImageLightbox from './ImageLightbox.vue'

const props = defineProps<{ tutorial: TutorialItem; heading?: string }>()

const lightboxOpen = ref(false)
const src = computed(() => assetUrl(props.tutorial.src))
const isPdf = computed(() => props.tutorial.type === 'pdf')
const fname = computed(() => fileName(props.tutorial.src))
// 浏览器内置 PDF 阅读器：隐藏自带的缩略图/下载工具栏干扰，保留翻页与缩放
const pdfSrc = computed(() => `${src.value}#toolbar=1&navpanes=0&view=FitH`)
</script>

<template>
  <div class="tutorial">
    <div class="tutorial-head">
      <span class="bar" aria-hidden="true"></span>
      <h2 v-if="heading">{{ heading }}</h2>
      <span class="tutorial-file" :title="tutorial.title">{{ tutorial.title }}</span>
      <div v-if="isPdf" class="tutorial-actions">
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
      <div v-else class="tutorial-actions">
        <button type="button" class="btn btn-outline btn-sm" @click="lightboxOpen = true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="2" />
            <path d="M16 16l4.5 4.5M11 8.5v5M8.5 11h5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
          放大查看
        </button>
        <a class="btn btn-outline btn-sm" :href="src" target="_blank" rel="noopener">新窗口打开</a>
      </div>
    </div>

    <!-- PDF 内嵌预览 -->
    <div v-if="isPdf" class="pdf-wrap">
      <iframe :src="pdfSrc" :title="tutorial.title" class="pdf-frame" loading="lazy"></iframe>
    </div>

    <!-- 长图直接展示，点击放大 -->
    <div v-else class="img-wrap">
      <img
        :src="src"
        :alt="tutorial.title"
        class="tutorial-img"
        loading="lazy"
        @click="lightboxOpen = true"
      />
    </div>

    <ImageLightbox :open="lightboxOpen" :src="src" :alt="tutorial.title" @close="lightboxOpen = false" />
  </div>
</template>

<style scoped>
.tutorial + .tutorial {
  margin-top: 16px;
}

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

.tutorial-file {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 16px;
  font-weight: 600;
  color: var(--ink-soft);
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

.pdf-frame {
  display: block;
  width: 100%;
  height: min(78vh, 860px);
  min-height: 520px;
  border: 0;
  background: #525659;
}

.img-wrap {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 14px;
  box-shadow: var(--shadow-xs);
}

.tutorial-img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: var(--radius-sm);
  cursor: zoom-in;
  transition: box-shadow 0.18s ease;
}

.tutorial-img:hover {
  box-shadow: var(--shadow-sm);
}

@media (max-width: 640px) {
  .tutorial-head {
    gap: 7px;
    margin-bottom: 10px;
  }
  .tutorial-head h2 {
    font-size: 17px;
  }
  .tutorial-file {
    font-size: 13px;
  }
  .tutorial-actions {
    gap: 6px;
  }
  .img-wrap {
    padding: 10px;
  }
  .pdf-frame {
    min-height: 420px;
    height: 70vh;
  }
}
</style>