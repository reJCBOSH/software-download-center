<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import DownloadAction from '../components/DownloadAction.vue'
import SiteNotice from '../components/SiteNotice.vue'
import TutorialViewer from '../components/TutorialViewer.vue'
import { useSoftware } from '../composables/useApps'
import { assetUrl } from '../utils/format'

const route = useRoute()
const { state, apps, categories } = useSoftware()

const app = computed(() => apps.value.find((a) => a.id === String(route.params.id)))
const category = computed(() => categories.value.find((c) => c.id === app.value?.category))

const tutorial = computed(() => app.value?.tutorial ?? null)

watch(
  [app, category],
  () => {
    if (app.value) document.title = `${app.value.name} · 软件下载中心`
  },
  { immediate: true },
)

const showBackTop = ref(false)

function onScroll() {
  showBackTop.value = window.scrollY > 360
}

function backToTop() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <div class="detail-page">
    <div class="container">
      <!-- 加载中 -->
      <div v-if="state.loading && !app" class="state-box gap-top">
        <strong>正在加载软件信息…</strong>
      </div>

      <!-- 加载失败 -->
      <div v-else-if="state.error && !app" class="state-box gap-top">
        <strong>软件数据加载失败</strong>
        <span>{{ state.error }}</span>
        <RouterLink to="/" class="btn btn-navy btn-sm">返回首页</RouterLink>
      </div>

      <!-- 未找到 -->
      <div v-else-if="!app" class="state-box gap-top">
        <strong>没有找到这款软件</strong>
        <span>它可能已下架或链接有误，请返回首页查看当前可下载的软件。</span>
        <RouterLink to="/" class="btn btn-navy btn-sm">返回软件首页</RouterLink>
      </div>

      <template v-else>
        <!-- 面包屑 -->
        <nav class="breadcrumb" aria-label="面包屑">
          <RouterLink to="/">软件首页</RouterLink>
          <span class="sep">/</span>
          <RouterLink :to="{ path: '/', query: { cat: app.category } }">{{ category?.name ?? app.category }}</RouterLink>
          <span class="sep">/</span>
          <span class="current">{{ app.name }}</span>
        </nav>

        <!-- 软件信息 -->
        <header class="app-hero">
          <div class="hero-icon">
            <img v-if="app.icon" :src="assetUrl(app.icon)" :alt="`${app.name} 图标`" width="76" height="76" />
            <span v-else class="fallback">{{ app.name.slice(0, 1) }}</span>
          </div>
          <div class="hero-main">
            <h1>{{ app.name }}</h1>
            <p class="hero-summary">{{ app.summary }}</p>
          </div>
        </header>

        <div class="detail-grid">
          <!-- 左侧主内容 -->
          <div class="detail-main">
            <!-- 下载 -->
            <section v-if="app.download" id="download" class="panel download-panel">
              <div class="download-head">
                <span class="bar" aria-hidden="true"></span>
                <h2>下载</h2>
              </div>
              <SiteNotice inline />
              <DownloadAction :item="app.download" variant="full" />
            </section>

            <!-- 使用教程 -->
            <section v-if="tutorial" id="tutorial" class="panel">
              <TutorialViewer :tutorial="tutorial" heading="使用教程" />
            </section>

            </div>

          <!-- 右侧边栏 -->
          <aside class="detail-aside">
            <div class="aside-card">
              <span class="aside-label">需要帮助？</span>
              <p class="aside-title">安装或使用遇到问题</p>
              <p class="aside-desc">可查看帮助中心，或直接联系 IT 支持获取远程协助。</p>
              <RouterLink to="/help" class="btn btn-outline btn-sm">联系 IT 支持</RouterLink>
            </div>
          </aside>
        </div>
      </template>
    </div>

    <Transition name="backtop">
      <button
        v-if="showBackTop"
        type="button"
        class="back-top"
        aria-label="返回顶部"
        title="返回顶部"
        @click="backToTop"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 19V5m0 0-6 6m6-6 6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        返回顶部
      </button>
    </Transition>
  </div>
</template>

<style scoped>
.gap-top {
  margin-top: 32px;
}

.breadcrumb {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 20px 0 14px;
  font-size: 13.5px;
  color: var(--ink-mute);
}

.breadcrumb a:hover {
  color: var(--world);
}

.breadcrumb .current {
  color: var(--ink);
  font-weight: 600;
}

.sep {
  color: var(--line);
}

/* ---------- 软件信息 ---------- */
.app-hero {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 6px 2px 24px;
  border-bottom: 1px solid var(--line);
}

.hero-icon {
  flex: none;
  width: 82px;
  height: 82px;
  border-radius: 20px;
  background: #fff;
  border: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-xs);
  overflow: hidden;
}

.hero-icon img {
  width: 62px;
  height: 62px;
  object-fit: contain;
}

.hero-icon .fallback {
  font-size: 34px;
  font-weight: 700;
  color: var(--world);
}

.hero-main {
  min-width: 0;
  flex: 1;
}

.hero-main h1 {
  font-size: 30px;
  font-weight: 800;
  letter-spacing: 0.01em;
  line-height: 1.25;
  color: var(--ink);
}

.hero-summary {
  margin-top: 8px;
  color: var(--ink-soft);
  font-size: 15px;
  line-height: 1.7;
  max-width: 780px;
}

/* ---------- 布局 ---------- */
.detail-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 24px;
  margin-top: 22px;
  align-items: start;
}

.detail-main {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.panel {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 22px;
  box-shadow: var(--shadow-xs);
  scroll-margin-top: 88px;
}

.download-panel {
  border-top: 3px solid var(--world);
  padding-top: 20px;
}

.download-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}

.download-head .bar {
  width: 4px;
  height: 18px;
  border-radius: 2px;
  background: var(--world);
}

.download-head h2 {
  font-size: 19px;
  font-weight: 700;
  color: var(--ink);
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.panel-title .bar {
  width: 4px;
  height: 18px;
  border-radius: 2px;
  background: var(--world);
}

.panel-title h2 {
  font-size: 20px;
  font-weight: 700;
  color: var(--ink);
}

.panel-hint {
  font-size: 12px;
  color: var(--ink-mute);
  margin-left: auto;
  font-family: var(--font-mono);
}

/* ---------- 侧栏 ---------- */
.detail-aside {
  display: flex;
  flex-direction: column;
  gap: 22px;
  min-width: 0;
}

.aside-card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 20px;
  box-shadow: var(--shadow-xs);
}

.aside-label {
  display: inline-block;
  font-size: 12px;
  font-weight: 700;
  color: var(--world);
  letter-spacing: 0.04em;
}

.aside-title {
  margin-top: 8px;
  font-size: 15px;
  font-weight: 700;
  color: var(--ink);
}

.aside-desc {
  margin: 6px 0 14px;
  font-size: 13px;
  line-height: 1.65;
  color: var(--ink-mute);
}

/* ---------- 返回顶部 ---------- */
.back-top {
  position: fixed;
  right: 28px;
  bottom: 32px;
  z-index: 40;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 14px;
  border-radius: var(--radius-chip);
  border: 1px solid rgba(239, 244, 249, 0.18);
  background: var(--world);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  line-height: 1;
  box-shadow: 0 8px 20px rgba(11, 31, 58, 0.22);
  transition: background-color var(--t-fast) var(--ease), transform var(--t-mid) var(--ease),
    box-shadow var(--t-mid) var(--ease);
}

.back-top:hover {
  background: var(--world-hover);
  transform: translateY(-2px);
  box-shadow: 0 12px 26px rgba(11, 31, 58, 0.28);
}

.back-top:active {
  background: var(--world-press);
  transform: translateY(0);
}

.backtop-enter-active,
.backtop-leave-active {
  transition: opacity var(--t-mid) var(--ease), transform var(--t-mid) var(--ease);
}

.backtop-enter-from,
.backtop-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 960px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .app-hero {
    align-items: flex-start;
    gap: 14px;
    padding: 4px 2px 20px;
  }
  .hero-icon {
    width: 64px;
    height: 64px;
    border-radius: 16px;
  }
  .hero-icon img {
    width: 48px;
    height: 48px;
  }
  .hero-icon .fallback {
    font-size: 28px;
  }
  .hero-main h1 {
    font-size: 23px;
  }
  .hero-summary {
    font-size: 14px;
    margin-top: 6px;
  }
  .panel {
    padding: 16px;
  }
  .back-top {
    right: 16px;
    bottom: 20px;
    height: 38px;
    padding: 0 12px;
    font-size: 12.5px;
  }
}
</style>