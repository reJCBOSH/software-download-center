<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { siteConfig } from '../../site.config'

onMounted(() => {
  document.title = `页面不存在 · ${siteConfig.title}`
})
</script>

<template>
  <div class="container">
    <div class="state-box notfound">
      <span class="code">404</span>
      <strong>页面不存在</strong>
      <span>你访问的地址可能已经变更或输入有误。</span>
      <RouterLink to="/" class="btn btn-primary btn-sm">返回软件首页</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.notfound {
  margin-top: 48px;
  padding: 72px 24px;
}

.code {
  font-size: 56px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: 4px;
  color: var(--world);
  font-family: var(--font-mono);
}
</style>