<script setup lang="ts">
import { siteConfig } from '../../site.config'
import { assetUrl } from '../utils/format'

withDefaults(defineProps<{ size?: number; alt?: string }>(), {
  size: 40,
  alt: '品牌标志',
})

const src = assetUrl(siteConfig.logo.mark)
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