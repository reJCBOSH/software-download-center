<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useSoftware } from '../composables/useApps'

const { site } = useSoftware()
const brand = computed(() => site.value?.brand ?? '浙江芮航海运集团')
const title = computed(() => site.value?.title ?? '软件下载中心')
const wordmarkWhite = `${import.meta.env.BASE_URL || '/'}brand/ruihang-wordmark-white.png`
const year = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-col footer-brand">
        <div class="footer-logo-row">
          <img class="footer-wordmark" :src="wordmarkWhite" alt="芮航海运 RUIHANGHAIYUN" draggable="false" />
          <span class="footer-logo-sep">|</span>
          <strong>{{ title }}</strong>
        </div>
        <p>常用办公软件统一入口：快速下载、自助安装、按步骤完成设置。</p>
      </div>
      <div class="footer-col">
        <span class="footer-label">快速入口</span>
        <div class="footer-links">
          <RouterLink to="/">软件首页</RouterLink>
          <RouterLink to="/help">帮助中心</RouterLink>
        </div>
      </div>
    </div>
    <div class="container footer-bottom">
      <span>© {{ year }} {{ brand }} 信息部维护</span>
      <span>仅限公司内网使用</span>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  margin-top: 56px;
  background: var(--abyss);
  color: rgba(239, 244, 249, 0.74);
  border-top: 1px solid rgba(239, 244, 249, 0.12);
}

.footer-inner {
  display: grid;
  grid-template-columns: 1.6fr 1fr;
  gap: 32px;
  padding-top: 32px;
  padding-bottom: 24px;
}

.footer-col p {
  font-size: 13px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.6);
  margin-top: 6px;
}

.footer-logo-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.footer-wordmark {
  height: 24px;
  width: auto;
  display: block;
}

.footer-logo-sep {
  color: rgba(255, 255, 255, 0.28);
  font-size: 14px;
}

.footer-brand strong {
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 2px;
}

.footer-label {
  display: block;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 1px;
  margin-bottom: 4px;
}

.footer-links {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
}

.footer-links a:hover {
  color: #fff;
}

.footer-bottom {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding-top: 14px;
  padding-bottom: 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 12px;
  color: rgba(239, 244, 249, 0.48);
}

@media (max-width: 820px) {
  .footer-inner {
    grid-template-columns: 1fr;
    gap: 18px;
  }
  .site-footer {
    margin-top: 40px;
  }
}
</style>