<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter, type LocationQueryRaw } from 'vue-router'
import AppCard from '../components/AppCard.vue'
import SiteNotice from '../components/SiteNotice.vue'
import { useSoftware } from '../composables/useApps'

const route = useRoute()
const router = useRouter()
const { state, apps, site, categories, reload } = useSoftware()

const brand = computed(() => site.value?.brand ?? '公司名称')
const title = computed(() => site.value?.title ?? '软件下载中心')

const keyword = computed(() => String(route.query.q ?? ''))
const activeCat = computed(() => {
  const cat = String(route.query.cat ?? '')
  return categories.value.some((c) => c.id === cat) ? cat : 'all'
})

type QueryPatch = Record<string, string | undefined>

function patchQuery(patch: QueryPatch) {
  const next: LocationQueryRaw = { ...route.query }
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined || v === '' || v === 'all') delete next[k]
    else next[k] = v
  }
  void router.replace({ query: next })
}

function setKeyword(e: Event) {
  patchQuery({ q: (e.target as HTMLInputElement).value.trim() || undefined })
}

function clearFilters() {
  void router.replace({ query: {} })
}

const categoryName = (id: string) => categories.value.find((c) => c.id === id)?.name ?? id

const countByCat = computed(() => {
  const map: Record<string, number> = {}
  for (const a of apps.value) map[a.category] = (map[a.category] ?? 0) + 1
  return map
})

const filteredApps = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return apps.value.filter((a) => {
    if (activeCat.value !== 'all' && a.category !== activeCat.value) return false
    if (!kw) return true
    const hay = [a.name, a.summary, a.download?.version ?? '', categoryName(a.category)].join(' ').toLowerCase()
    return hay.includes(kw)
  })
})

const hasFilter = computed(() => Boolean(keyword.value) || activeCat.value !== 'all')

/** 点选分类；再次点击当前分类则取消，回到全部 */
function toggleCat(id: string) {
  patchQuery({ cat: activeCat.value === id ? undefined : id })
}

onMounted(() => {
  document.title = `${title.value} · ${brand.value}`
})
</script>

<template>
  <div class="home">
    <!-- 顶部栏：标题 + 搜索 -->
    <section class="topbar">
      <div class="container topbar-inner">
        <h1 class="topbar-title">{{ title }}</h1>
        <div class="topbar-search" role="search">
          <svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" />
            <path d="M16.5 16.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
          <input
            :value="keyword"
            type="search"
            class="search-input"
            placeholder="搜索软件名称、用途或版本…"
            aria-label="搜索软件"
            @input="setKeyword"
          />
          <button v-if="keyword" type="button" class="search-clear" aria-label="清空搜索" @click="patchQuery({ q: undefined })">
            ✕
          </button>
        </div>
      </div>
    </section>

    <!-- 使用提醒：搜索栏下方、分类栏上方 -->
    <SiteNotice />

    <!-- 分类栏 -->
    <div class="filter-bar">
      <div class="container filter-inner">
        <div class="cat-scroll" role="tablist" aria-label="软件分类">
          <button
            v-for="c in categories"
            :key="c.id"
            type="button"
            class="cat-chip"
            :class="{ active: activeCat === c.id }"
            :title="c.description"
            :aria-pressed="activeCat === c.id"
            @click="toggleCat(c.id)"
          >
            <span class="cat-icon" aria-hidden="true">{{ c.icon || '📦' }}</span>
            <span>{{ c.name }}</span>
            <span class="cat-count">{{ countByCat[c.id] ?? 0 }}</span>
          </button>
        </div>
      </div>
    </div>

    <section class="container list-section">
      <div class="list-head">
        <h2>
          {{ activeCat === 'all' ? '全部软件' : categoryName(activeCat) }}
          <span class="list-count">{{ filteredApps.length }} 款</span>
        </h2>
        <button v-if="hasFilter" type="button" class="link-btn" @click="clearFilters">清除搜索与分类</button>
      </div>

      <!-- 加载中 -->
      <div v-if="state.loading" class="grid">
        <div v-for="i in 6" :key="i" class="skeleton-card">
          <div class="sk sk-icon"></div>
          <div class="sk sk-line w60"></div>
          <div class="sk sk-line w90"></div>
          <div class="sk sk-line w75"></div>
          <div class="sk sk-btn"></div>
        </div>
      </div>

      <!-- 加载失败 -->
      <div v-else-if="state.error" class="state-box">
        <strong>软件列表加载失败</strong>
        <span>请确认服务器上的 data/software.json 存在且格式正确（{{ state.error }}）。</span>
        <button type="button" class="btn btn-primary btn-sm" @click="reload">重新加载</button>
      </div>

      <!-- 空结果 -->
      <div v-else-if="filteredApps.length === 0" class="state-box">
        <strong>没有找到匹配的软件</strong>
        <span>换个关键词试试，或清除分类与搜索条件查看全部软件。</span>
        <button type="button" class="btn btn-primary btn-sm" @click="clearFilters">查看全部软件</button>
      </div>

      <!-- 软件卡片网格 -->
      <div v-else class="grid">
        <AppCard
          v-for="app in filteredApps"
          :key="app.id"
          :app="app"
          :category-name="categoryName(app.category)"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
/* ---------- 顶部栏 ---------- */
.topbar {
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(520px 220px at 86% -20%, rgba(239, 244, 249, 0.16), transparent 70%),
    repeating-radial-gradient(circle at 94% 130%, transparent 0 26px, rgba(239, 244, 249, 0.06) 26px 27px),
    linear-gradient(120deg, var(--world) 0%, #113F88 55%, var(--world-2) 100%);
  color: #fff;
}

.topbar::after {
  content: '';
  position: absolute;
  right: -50px;
  bottom: -90px;
  width: 230px;
  height: 230px;
  border-radius: 50%;
  border: 1px solid rgba(239, 244, 249, 0.10);
  box-shadow: 0 0 0 46px rgba(239, 244, 249, 0.03), 0 0 0 92px rgba(239, 244, 249, 0.02);
  pointer-events: none;
}

.topbar-inner {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  height: 104px;
}

.topbar-title {
  font-size: 28px;
  font-weight: 800;
  letter-spacing: 0.01em;
  line-height: 1.2;
  color: #fff;
  white-space: nowrap;
}

.topbar-search {
  position: relative;
  display: flex;
  align-items: center;
  flex: 0 1 460px;
  min-width: 0;
}

.search-icon {
  position: absolute;
  left: 14px;
  color: var(--ink-mute);
  pointer-events: none;
}

.search-input {
  width: 100%;
  height: 42px;
  padding: 0 40px 0 40px;
  border-radius: 8px;
  border: 1px solid #BFCFE0;
  background: #fff;
  color: var(--ink);
  font-size: 14px;
  font-family: inherit;
  outline: none;
  box-shadow: 0 8px 22px rgba(7, 22, 46, 0.22);
  transition: border-color var(--t-fast) var(--ease), box-shadow var(--t-fast) var(--ease);
}

.search-input::placeholder {
  color: var(--ink-mute);
}

.search-input:focus {
  border-color: var(--world);
  box-shadow: 0 0 0 3px rgba(14, 54, 122, 0.22), 0 8px 22px rgba(7, 22, 46, 0.22);
}

.search-input::-webkit-search-cancel-button {
  display: none;
}

.search-clear {
  position: absolute;
  right: 9px;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 0;
  background: var(--paper-deep);
  color: var(--ink-soft);
  font-size: 11px;
}

.search-clear:hover {
  background: var(--world);
  color: #fff;
}

/* ---------- 筛选栏 ---------- */
.filter-bar {
  position: sticky;
  top: var(--header-h);
  z-index: 40;
  background: rgba(239, 244, 249, 0.94);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--line);
}

.filter-inner {
  display: block;
  padding-top: 12px;
  padding-bottom: 12px;
}

.cat-scroll {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: none;
}

.cat-scroll::-webkit-scrollbar {
  display: none;
}

.cat-chip {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid var(--line-strong);
  background: #fff;
  color: var(--ink-soft);
  font-size: 13.5px;
  font-weight: 500;
  transition: background-color var(--t-fast) var(--ease), border-color var(--t-fast) var(--ease),
    color var(--t-fast) var(--ease);
  white-space: nowrap;
}

.cat-chip:hover {
  border-color: var(--world);
  color: var(--world);
}

.cat-chip.active {
  background: var(--world);
  border-color: var(--world);
  color: #fff;
  font-weight: 650;
}

.cat-icon {
  font-size: 14px;
  line-height: 1;
  flex: none;
}

.cat-count {
  height: 18px;
  line-height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--paper-deep);
  color: var(--ink-soft);
  font-family: var(--font-mono);
  font-size: 11px;
}

.cat-chip.active .cat-count {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
}


/* ---------- 列表 ---------- */
.list-section {
  padding-top: 24px;
}

.list-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.list-head h2 {
  font-size: 20px;
  font-weight: 700;
  color: var(--ink);
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.list-count {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--ink-mute);
  font-family: var(--font-mono);
}

.link-btn {
  border: 0;
  background: none;
  color: var(--world);
  font-size: 13px;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.link-btn:hover {
  color: var(--world-hover);
}

.grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
}

/* ---------- 骨架屏 ---------- */
.skeleton-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
  background: #fff;
  border: 1px solid var(--line-soft);
  border-radius: var(--radius);
}

.sk {
  border-radius: 8px;
  background: linear-gradient(90deg, #E2EAF3 25%, #F5F8FC 50%, #E2EAF3 75%);
  background-size: 200% 100%;
  animation: shimmer 1.3s infinite linear;
}

.sk-icon {
  width: 56px;
  height: 56px;
  border-radius: 13px;
}

.sk-line {
  height: 13px;
}

.sk-btn {
  height: 34px;
  width: 120px;
  margin-top: 6px;
}

.w60 {
  width: 60%;
}
.w90 {
  width: 90%;
}
.w75 {
  width: 75%;
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

@media (max-width: 1100px) {
  .grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .topbar-inner {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
    height: auto;
    padding-top: 16px;
    padding-bottom: 16px;
  }
  .topbar-title {
    font-size: 21px;
  }
  .topbar-search {
    flex: none;
  }
  .search-input {
    height: 40px;
  }
}

@media (max-width: 720px) {
  .filter-bar {
    position: static;
  }
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>