<script setup lang="ts">
import { computed, onMounted } from 'vue'
import FaqAccordion from '../components/FaqAccordion.vue'
import { useFaq, useSoftware } from '../composables/useApps'
import { siteConfig } from '../../site.config'

const { state, contacts, faqs, reload } = useFaq()
const { apps } = useSoftware()

const appName = (id?: string) => (id ? apps.value.find((a) => a.id === id)?.name ?? id : '')

const faqItems = computed(() =>
  faqs.value.map((f) => ({
    question: f.appId ? `${f.question}（${appName(f.appId)}）` : f.question,
    answer: f.answer,
  })),
)

onMounted(() => {
  document.title = `帮助中心 · ${siteConfig.title}`
})
</script>

<template>
  <div class="help-page">
    <div class="container">
      <div class="page-head">
        <h1>帮助中心</h1>
        <p>下载、安装、设置过程中遇到问题，先看下面的常见问题；仍未解决可直接联系 IT 支持。</p>
      </div>

      <!-- 联系方式 -->
      <section class="help-section">
        <h2 class="section-title"><span class="bar"></span>联系 IT 支持</h2>

        <div v-if="state.loading" class="state-box">
          <strong>正在加载联系方式…</strong>
        </div>
        <div v-else-if="state.error" class="state-box">
          <strong>联系方式加载失败</strong>
          <span>{{ state.error }}</span>
          <button type="button" class="btn btn-primary btn-sm" @click="reload">重新加载</button>
        </div>
        <div v-else-if="contacts.length === 0" class="state-box">
          <strong>暂未配置联系方式</strong>
          <span>请在 data/faq.json 的 contacts 中填写 IT 维护人信息。</span>
        </div>
        <div v-else class="contact-grid">
          <div v-for="(c, i) in contacts" :key="i" class="contact-card">
            <div class="contact-avatar">{{ c.name.slice(0, 1) }}</div>
            <div class="contact-body">
              <strong>{{ c.name }}</strong>
              <span v-if="c.role" class="contact-role">{{ c.role }}</span>
              <dl>
                <template v-if="c.phone">
                  <dt>电话 / 内线</dt>
                  <dd>{{ c.phone }}</dd>
                </template>
                <template v-if="c.email">
                  <dt>邮箱</dt>
                  <dd>{{ c.email }}</dd>
                </template>
                <template v-if="c.remark">
                  <dt>说明</dt>
                  <dd>{{ c.remark }}</dd>
                </template>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <!-- 常见问题 -->
      <section class="help-section">
        <h2 class="section-title"><span class="bar"></span>常见问题</h2>
        <div v-if="state.loading" class="state-box">
          <strong>正在加载常见问题…</strong>
        </div>
        <div v-else-if="faqItems.length === 0" class="state-box">
          <strong>暂未配置常见问题</strong>
          <span>请在 data/faq.json 的 faqs 中添加问答。</span>
        </div>
        <FaqAccordion v-else :items="faqItems" />
      </section>
    </div>
  </div>
</template>

<style scoped>
.help-section {
  margin-top: 26px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 20px;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 14px;
}

.section-title .bar {
  width: 4px;
  height: 18px;
  border-radius: 2px;
  background: var(--world);
}

.contact-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.contact-card {
  display: flex;
  gap: 14px;
  padding: 20px;
  background: #fff;
  border: 1px solid var(--line);
  border-top: 3px solid var(--world);
  border-radius: var(--radius);
  box-shadow: var(--shadow-xs);
}

.contact-avatar {
  flex: none;
  width: 48px;
  height: 48px;
  border-radius: 13px;
  background: var(--world);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 19px;
}

.contact-body {
  min-width: 0;
  flex: 1;
}

.contact-body strong {
  display: block;
  font-size: 16px;
  color: var(--ink);
}

.contact-role {
  display: block;
  font-size: 12.5px;
  color: var(--ink-mute);
  margin-top: 2px;
}

.contact-body dl {
  margin: 10px 0 0;
  display: grid;
  grid-template-columns: 76px 1fr;
  gap: 6px 10px;
  font-size: 13.5px;
}

.contact-body dt {
  color: var(--ink-mute);
}

.contact-body dd {
  margin: 0;
  color: var(--ink);
  word-break: break-all;
  font-family: var(--font-mono);
  font-size: 13px;
}
</style>