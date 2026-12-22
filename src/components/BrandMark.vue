<script setup lang="ts">
import { computed } from 'vue'

withDefaults(defineProps<{ size?: number; alt?: string }>(), {
  size: 40,
  alt: '芮航海运',
})

const src = computed(() => `${import.meta.env.BASE_URL || '/'}brand/ruihang-mark.png`)
</script>

<template>
  <img
    class="brand-mark"
    :src="src"
    :alt="alt"
    :width="size"
    :height="Math.round(size * 0.976)"
    draggable="false"
  />
</template>

<style scoped>
.brand-mark {
  display: block;
  flex: none;
  object-fit: contain;
  filter: drop-shadow(0 2px 6px rgba(7, 22, 46, 0.22));
}
</style>