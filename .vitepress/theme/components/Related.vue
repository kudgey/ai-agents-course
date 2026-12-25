<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { related } from '../related'

const { page, theme } = useData()
const n = computed(() => /^lectures\/(\d\d)\.md$/.exec(page.value.relativePath)?.[1] ?? '')
// «12 · Tool use і ReAct: як модель…» → «12. Tool use і ReAct»
const titles = computed<Record<string, string>>(() => Object.fromEntries(Object.values(theme.value.sidebar).flat().flatMap((g: any) => g.items)
  .map((i: any) => /^(\d\d) · ([^:]+)/.exec(i.text)).filter(Boolean).map((m: any) => [m[1], `${+m[1]}. ${m[2]}`])))
const rows = computed(() => [
  { label: 'Спочатку прочитайте', to: related[n.value]?.before ?? [] },
  { label: 'Продовження теми', to: related[n.value]?.after ?? [] },
].filter(r => r.to.length))
</script>

<template>
  <nav v-if="rows.length" class="uk-rel" aria-label="Пов'язані лекції">
    <p v-for="r in rows" :key="r.label"><span>{{ r.label }}</span><a v-for="k in r.to" :key="k" :href="withBase(`/lectures/${k}`)">{{ titles[k] }}</a></p>
  </nav>
</template>
