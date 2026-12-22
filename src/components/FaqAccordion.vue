<script setup lang="ts">
defineProps<{
  items: { question: string; answer: string }[]
}>()
</script>

<template>
  <div class="faq-list">
    <details v-for="(item, idx) in items" :key="idx" class="faq-item">
      <summary class="faq-q">
        <span class="faq-mark">Q</span>
        <span class="faq-q-text">{{ item.question }}</span>
        <svg class="faq-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </summary>
      <div class="faq-a">
        <span class="faq-mark a">A</span>
        <p>{{ item.answer }}</p>
      </div>
    </details>
  </div>
</template>

<style scoped>
.faq-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.faq-item {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.faq-item[open] {
  border-color: var(--world);
  box-shadow: var(--shadow-xs);
}

.faq-q {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  cursor: pointer;
  list-style: none;
  font-weight: 600;
  color: var(--ink);
  font-size: 14.5px;
}

.faq-q::-webkit-details-marker {
  display: none;
}

.faq-mark {
  flex: none;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  background: var(--world);
  color: #fff;
  font-family: var(--font-mono);
}

.faq-mark.a {
  background: var(--world-2);
  color: #fff;
}

.faq-q-text {
  flex: 1;
}

.faq-arrow {
  flex: none;
  color: var(--ink-mute);
  transition: transform 0.2s ease;
}

.faq-item[open] .faq-arrow {
  transform: rotate(180deg);
  color: var(--world);
}

.faq-a {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 0 16px 16px;
  font-size: 14px;
  color: var(--ink-soft);
  line-height: 1.75;
}

.faq-a p {
  white-space: pre-line;
  flex: 1;
}
</style>