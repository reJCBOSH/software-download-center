<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import DownloadAction from '../components/DownloadAction.vue'
import FaqAccordion from '../components/FaqAccordion.vue'
import SiteNotice from '../components/SiteNotice.vue'
import TutorialViewer from '../components/TutorialViewer.vue'
import { useSoftware } from '../composables/useApps'
import { assetUrl } from '../utils/format'

const route = useRoute()
const { state, apps, categories } = useSoftware()

const app = computed(() => apps.value.find((a) => a.id === String(route.params.id)))
const category = computed(() => categories.value.find((c) => c.id === app.value?.category))

const installTutorial = computed(() => app.value?.installTutorial ?? null)
const settingsTutorial = computed(() => app.value?.settingsTutorial ?? null)
const faqs = computed(() => app.value?.faqs ?? [])

const sections = computed(() => {
  const list: { id: string; label: string }[] = [{ id: 'download', label: '下载' }]
  if (installTutorial.value) list.push({ id: 'install-tutorials', label: '安装教程' })
  if (settingsTutorial.value) list.push({ id: 'settings-tutorials', label: '设置教程' })
  return list
})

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

        <!-- 软件头部 -->
        <header class="app-hero">
          <div class="hero-icon">
            <img v-if="app.icon" :src="assetUrl(app.icon)" :alt="`${app.name} 图标`" width="76" height="76" />
            <span v-else class="fallback">{{ app.name.slice(0, 1) }}</span>
          </div>
          <div class="hero-main">
            <div class="hero-title-row">
              <h1>{{ app.name }}</h1>
            </div>
            <p class="hero-summary">{{ app.summary }}</p>
          </div>
        </header>

        <div class="detail-grid">
          <!-- 左侧主内容 -->
          <div class="detail-main">
            <!-- 下载 -->
            <section v-if="app.download" id="download" class="panel download-panel">
              <div class="panel-title">
                <span class="bar"></span>
                <h2>下载</h2>
              </div>
              <SiteNotice inline />
              <DownloadAction :item="app.download" variant="full" />
            </section>

            <!-- 安装教程 -->
            <section v-if="installTutorial" id="install-tutorials" class="panel">
              <TutorialViewer :tutorial="installTutorial" heading="安装教程" />
            </section>

            <!-- 设置教程 -->
            <section v-if="settingsTutorial" id="settings-tutorials" class="panel">
              <TutorialViewer :tutorial="settingsTutorial" heading="设置教程" />
            </section>

            </div>

          <!-- 右侧边栏 -->
          <aside class="detail-aside">
            <div class="aside-card">
              <h3>本页导航</h3>
              <ul class="toc">
                <li v-for="s in sections" :key="s.id">
                  <a :href="`#${s.id}`">{{ s.label }}</a>
                </li>
              </ul>

              <div class="aside-help">
                <p>安装或设置过程中遇到问题？</p>
                <RouterLink to="/help" class="btn btn-outline btn-sm">联系 IT 支持</RouterLink>
              </div>
            </div>

            <!-- 常见问题 -->
            <section v-if="faqs.length" id="faqs" class="panel faq-panel">
              <div class="panel-title">
                <span class="bar"></span>
                <h2>常见问题</h2>
              </div>
              <FaqAccordion :items="faqs" />
            </section>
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

/* ---------- 头部卡片 ---------- */
.app-hero {
  display: flex;
  align-items: flex-start;
  gap: 22px;
  padding: 26px;
  background:
    radial-gradient(520px 240px at 92% -10%, rgba(239, 244, 249, 0.16), transparent 70%),
    repeating-radial-gradient(circle at 104% 128%, transparent 0 28px, rgba(239, 244, 249, 0.06) 28px 29px),
    linear-gradient(150deg, var(--world), var(--world-2));
  color: #fff;
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  position: relative;
  overflow: hidden;
}

.app-hero::after {
  content: '';
  position: absolute;
  right: -40px;
  bottom: -50px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  border: 1px solid rgba(197, 214, 242, 0.22);
  pointer-events: none;
}

.hero-icon {
  flex: none;
  width: 92px;
  height: 92px;
  border-radius: 24px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 24px rgba(7, 22, 46, 0.28);
  overflow: hidden;
}

.hero-icon img {
  width: 72px;
  height: 72px;
  object-fit: contain;
}

.hero-icon .fallback {
  font-size: 38px;
  font-weight: 700;
  color: var(--world);
}

.hero-main {
  min-width: 0;
  flex: 1;
}

.hero-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.hero-title-row h1 {
  font-size: 28px;
  font-weight: 800;
  letter-spacing: 0.01em;
  line-height: 1.25;
}


.hero-summary {
  margin-top: 8px;
  color: rgba(239, 244, 249, 0.84);
  font-size: 14.5px;
  max-width: 720px;
}

/* ---------- 布局 ---------- */
.detail-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 24px;
  margin-top: 24px;
  align-items: start;
}

.detail-main {
  display: flex;
  flex-direction: column;
  gap: 22px;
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

.download-panel {
  border-top: 3px solid var(--world);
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

.aside-card h3 {
  font-size: 14px;
  font-weight: 700;
  color: var(--ink);
  letter-spacing: 0.06em;
  margin-bottom: 10px;
}

.toc {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.toc a {
  display: block;
  padding: 7px 10px;
  border-radius: 8px;
  font-size: 14px;
  color: var(--ink-soft);
  border-left: 3px solid transparent;
}

.toc a:hover {
  background: var(--paper);
  color: var(--world);
  border-left-color: var(--world);
}

.aside-help {
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px dashed var(--line);
}

.aside-help p {
  font-size: 13px;
  color: var(--ink-soft);
  margin-bottom: 10px;
}

.faq-panel {
  padding: 18px;
}

.faq-panel .panel-title {
  margin-bottom: 12px;
}

.faq-panel .panel-title h2 {
  font-size: 17px;
}

.faq-panel :deep(.faq-list) {
  gap: 8px;
}

.faq-panel :deep(.faq-q) {
  padding: 11px 12px;
  gap: 8px;
  font-size: 13.5px;
}

.faq-panel :deep(.faq-a) {
  padding: 0 12px 13px;
  gap: 8px;
  font-size: 13px;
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
  .toc {
    flex-direction: row;
    flex-wrap: wrap;
  }
  .toc a {
    border-left: 0;
    background: var(--paper);
    padding: 5px 12px;
    border-radius: 999px;
    font-size: 13px;
  }
}

@media (max-width: 640px) {
  .app-hero {
    flex-direction: column;
    padding: 20px;
    gap: 14px;
  }
  .hero-icon {
    width: 72px;
    height: 72px;
    border-radius: 18px;
  }
  .hero-icon img {
    width: 56px;
    height: 56px;
  }
  .hero-title-row h1 {
    font-size: 23px;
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