<script setup lang="ts">
defineProps<{ inline?: boolean }>()
</script>

<template>
  <aside class="site-notice" :class="{ inline }" role="alert" aria-label="使用提醒">
    <div class="notice-inner" :class="{ container: !inline }">
      <span class="notice-tag">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 3.6 2.8 19.2a1 1 0 0 0 .86 1.5h16.68a1 1 0 0 0 .86-1.5L12 3.6Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" />
          <path d="M12 9.8v4.4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          <circle cx="12" cy="17" r="1" fill="currentColor" />
        </svg>
        使用提醒
      </span>
      <p>建议使用 Chrome / Edge 浏览器访问；压缩包下载后请先解压，再按教程操作；安装遇到问题请联系 IT 支持。</p>
    </div>
  </aside>
</template>

<style scoped>
.site-notice {
  background: #FFF7F5;
  border-bottom: 1px solid #EDD2CD;
  color: var(--ink-soft);
  font-size: 13px;
  line-height: 1.6;
}

.site-notice.inline {
  border: 1px solid #EDD2CD;
  border-radius: var(--radius-sm);
  margin-bottom: 14px;
}

.site-notice.inline .notice-inner {
  padding: 7px 12px;
}

.notice-inner {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 40px;
  padding-top: 7px;
  padding-bottom: 7px;
}

.notice-tag {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 24px;
  padding: 0 9px;
  border-radius: var(--radius-chip);
  background: rgba(200, 27, 29, 0.08);
  border: 1px solid rgba(168, 20, 22, 0.22);
  color: var(--red-deep);
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
}

.site-notice p {
  min-width: 0;
  color: var(--ink-soft);
}

@media (max-width: 720px) {
  .notice-inner {
    align-items: flex-start;
    padding-top: 8px;
    padding-bottom: 8px;
  }
  .notice-tag {
    margin-top: 1px;
  }
}
</style>