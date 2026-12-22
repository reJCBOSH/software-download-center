<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue'

const props = defineProps<{
  open: boolean
  src: string
  alt?: string
}>()

const emit = defineEmits<{ (e: 'close'): void }>()

const zoomed = ref(false)

function close() {
  emit('close')
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') close()
}

watch(
  () => props.open,
  (val) => {
    zoomed.value = false
    document.body.style.overflow = val ? 'hidden' : ''
    if (val) window.addEventListener('keydown', onKey)
    else window.removeEventListener('keydown', onKey)
  },
)

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="lightbox" role="dialog" aria-modal="true" :aria-label="alt || '教程图片预览'" @click.self="close">
      <div class="lb-toolbar">
        <button type="button" class="lb-btn" @click="zoomed = !zoomed">
          {{ zoomed ? '适应屏幕' : '原始比例' }}
        </button>
        <a class="lb-btn" :href="src" target="_blank" rel="noopener">新窗口打开</a>
        <button type="button" class="lb-btn primary" @click="close">关闭 ✕</button>
      </div>
      <div class="lb-stage" :class="{ zoomed }" @click.self="close">
        <img :src="src" :alt="alt || '教程图片'" :class="{ zoomed }" @click="zoomed = !zoomed" />
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.lightbox {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  flex-direction: column;
  background: rgba(7, 22, 46, 0.94);
  backdrop-filter: blur(4px);
}

.lb-toolbar {
  flex: none;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 20px;
}

.lb-btn {
  height: 36px;
  padding: 0 14px;
  display: inline-flex;
  align-items: center;
  border-radius: 9px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  font-size: 13.5px;
  font-weight: 500;
}

.lb-btn:hover {
  background: rgba(255, 255, 255, 0.18);
}

.lb-btn.primary {
  background: var(--world);
  border-color: var(--world);
  color: #fff;
  font-weight: 600;
}

.lb-btn.primary:hover {
  background: var(--world-hover);
  border-color: var(--world-hover);
}

.lb-stage {
  flex: 1;
  min-height: 0;
  overflow: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 20px 20px;
}

.lb-stage.zoomed {
  align-items: flex-start;
  justify-content: flex-start;
}

.lb-stage img {
  max-width: 100%;
  max-height: 100%;
  border-radius: 8px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.55);
  cursor: zoom-in;
}

.lb-stage img.zoomed {
  max-width: none;
  max-height: none;
  cursor: zoom-out;
}
</style>