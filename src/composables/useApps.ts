import { computed, reactive } from 'vue'
import type { FaqData, SoftwareApp, SoftwareData } from '../types'
import { assetUrl } from '../utils/format'

interface StoreState<T> {
  loading: boolean
  error: string
  data: T | null
}

const softwareState = reactive<StoreState<SoftwareData>>({ loading: true, error: '', data: null })
const faqState = reactive<StoreState<FaqData>>({ loading: true, error: '', data: null })
let softwareStarted = false
let faqStarted = false

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(assetUrl(path), { cache: 'no-cache' })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return (await res.json()) as T
}

async function loadSoftware() {
  softwareState.loading = true
  softwareState.error = ''
  try {
    softwareState.data = await fetchJson<SoftwareData>('data/software.json')
  } catch (e) {
    softwareState.error = e instanceof Error ? e.message : String(e)
  } finally {
    softwareState.loading = false
  }
}

async function loadFaq() {
  faqState.loading = true
  faqState.error = ''
  try {
    faqState.data = await fetchJson<FaqData>('data/faq.json')
  } catch (e) {
    faqState.error = e instanceof Error ? e.message : String(e)
  } finally {
    faqState.loading = false
  }
}

const sortedApps = computed<SoftwareApp[]>(() => {
  const list = softwareState.data?.apps ?? []
  return [...list].sort((a, b) => {
    const oa = a.order ?? 9999
    const ob = b.order ?? 9999
    if (oa !== ob) return oa - ob
    return a.name.localeCompare(b.name, 'zh-CN')
  })
})

export function useSoftware() {
  if (!softwareStarted) {
    softwareStarted = true
    void loadSoftware()
  }
  return {
    state: softwareState,
    apps: sortedApps,
    site: computed(() => softwareState.data?.site ?? null),
    categories: computed(() => softwareState.data?.categories ?? []),
    reload: loadSoftware,
  }
}

export function useFaq() {
  if (!faqStarted) {
    faqStarted = true
    void loadFaq()
  }
  return {
    state: faqState,
    contacts: computed(() => faqState.data?.contacts ?? []),
    faqs: computed(() => faqState.data?.faqs ?? []),
    reload: loadFaq,
  }
}

export function findApp(apps: SoftwareApp[], id: string): SoftwareApp | undefined {
  return apps.find((a) => a.id === id)
}