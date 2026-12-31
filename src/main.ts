import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { siteConfig } from '../site.config'
import { assetUrl } from './utils/format'
import './styles/main.css'

document.title = `${siteConfig.title} · ${siteConfig.brand}`
document.querySelector('meta[name="description"]')?.setAttribute('content', siteConfig.description)

const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
if (favicon) {
  if (siteConfig.logo.favicon.toLowerCase().endsWith('.svg')) favicon.type = 'image/svg+xml'
  else favicon.removeAttribute('type')
  favicon.href = assetUrl(siteConfig.logo.favicon)
}

createApp(App).use(router).mount('#app')
