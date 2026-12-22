<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import BrandMark from './BrandMark.vue'
import { useSoftware } from '../composables/useApps'

const route = useRoute()
const { site } = useSoftware()

const brand = computed(() => site.value?.brand ?? '浙江芮航海运集团')
const title = computed(() => site.value?.title ?? '软件下载中心')
const wordmarkWhite = `${import.meta.env.BASE_URL || '/'}brand/ruihang-wordmark-white.png`

const navs = [
  { to: '/', label: '软件首页', match: (p: string) => p === '/' || p.startsWith('/app/') },
  { to: '/help', label: '帮助中心', match: (p: string) => p.startsWith('/help') },
]
</script>

<template>
  <header class="site-header">
    <div class="container header-inner">
      <RouterLink to="/" class="brand" :aria-label="`${brand} ${title}，返回首页`">
        <BrandMark :size="38" :alt="`${brand}标志`" />
        <span class="brand-divider" aria-hidden="true"></span>
        <span class="brand-text">
          <img class="brand-wordmark" :src="wordmarkWhite" alt="芮航海运 RUIHANGHAIYUN" draggable="false" />
          <span class="brand-title">{{ title }}</span>
        </span>
      </RouterLink>

      <nav class="nav" aria-label="主导航">
        <RouterLink
          v-for="n in navs"
          :key="n.to"
          :to="n.to"
          class="nav-link"
          :class="{ active: n.match(route.path) }"
        >
          {{ n.label }}
        </RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 50;
  height: var(--header-h);
  background: linear-gradient(180deg, #0B2553, var(--world));
  color: #fff;
  box-shadow: 0 4px 16px rgba(7, 22, 46, 0.22);
}

.site-header::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1px;
  background: rgba(239, 244, 249, 0.14);
}

.header-inner {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.brand-divider {
  width: 1px;
  height: 34px;
  background: rgba(255, 255, 255, 0.24);
  flex: none;
}

.brand-text {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 3px;
  line-height: 1;
  min-width: 0;
}

.brand-wordmark {
  height: 22px;
  width: auto;
  display: block;
}

.brand-title {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 3px;
  color: #fff;
  white-space: nowrap;
}

.nav {
  display: flex;
  align-items: center;
  gap: 6px;
}

.nav-link {
  position: relative;
  padding: 8px 14px;
  border-radius: 8px;
  font-size: 14.5px;
  color: rgba(239, 244, 249, 0.78);
  transition: color var(--t-fast) var(--ease), background-color var(--t-fast) var(--ease);
  white-space: nowrap;
}

.nav-link:hover {
  color: #fff;
  background: rgba(239, 244, 249, 0.08);
}

.nav-link.active {
  color: #fff;
  font-weight: 600;
}

.nav-link.active::after {
  content: '';
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 0;
  height: 2px;
  border-radius: 2px;
  background: #EFF4F9;
}

@media (max-width: 720px) {
  .site-header {
    height: auto;
  }
  .header-inner {
    flex-wrap: wrap;
    padding-top: 10px;
    padding-bottom: 8px;
    gap: 6px;
  }
  .brand-wordmark {
    height: 21px;
  }
  .brand-title {
    font-size: 13px;
    letter-spacing: 3px;
  }
  .nav {
    width: 100%;
    gap: 2px;
    overflow-x: auto;
  }
  .nav-link {
    padding: 6px 10px;
    font-size: 14px;
  }
  .nav-link.active::after {
    left: 10px;
    right: 10px;
  }
}
</style>