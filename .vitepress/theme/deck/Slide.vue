<script setup lang="ts">
/* Один екран презентації. Сторінки будує course-gamma-2026/tools/build_slides.py зі slides/NN.md.
   Екран відкривається одразу цілим. Масштаб добирається сам: віджет — найбільший, за якого він уміщається
   (якщо після кліків виросте, з'явиться прокрутка), текстовий екран — до 1,2, щоб не лишати порожнечі. */
import { computed, inject, nextTick, onMounted, ref, watch } from 'vue'
import { deckKey } from './state'

const props = defineProps<{ n: number; total: number; kind: string; t: string; part?: string; lazy?: boolean; side?: boolean; w?: number; dense?: boolean }>()
const deck = inject(deckKey)!
const active = computed(() => deck.cur === props.n)
const live = computed(() => !props.lazy || deck.seen[props.n])
const body = ref<HTMLElement>()
const head = computed(() => props.t.split('`'))                    // `код` у заголовку
const GROW = ['text', 'table', 'terms', 'formula', 'map', 'flow', 'plan', 'seq', 'bars']

async function fit() {
  if (!active.value) return
  await nextTick(); await nextTick()
  const box = body.value, h2 = box?.previousElementSibling?.querySelector?.('h2') as HTMLElement | null
  if (h2) for (let k = 42; k >= 36; k--) {                         // заголовок в один рядок, якщо він туди вміщається
    h2.style.setProperty('--h', `${k}px`)
    if (h2.offsetHeight < k * 1.1 * 1.5) break
  }
  if (box && GROW.includes(props.kind)) {
    for (let k = props.kind === 'bars' ? 1.08 : 1.16; k >= 0.995; k -= 0.04) {
      box.style.setProperty('zoom', k.toFixed(2))
      const r = box.getBoundingClientRect(), a = box.firstElementChild!.getBoundingClientRect(), b = box.lastElementChild!.getBoundingClientRect()
      const right = (e: Element) => e.getBoundingClientRect().right
      const wide = [...box.querySelectorAll('mjx-container > svg')].some(e => right(e) > right(e.closest('.f, .m, td, .dk-tile') ?? box) - 16)     // формула з полем у рамці
        || [...box.querySelectorAll('.dk-bars .tr b')].some(e => right(e) > right(e.closest('.b')!) + 1)                                         // число після смужки
        || [...box.querySelectorAll('code')].some(e => !/\s/.test(e.textContent!.trim()) && e.getClientRects().length > 1)                       // ім'я функції не рветься
      if (b.bottom - a.top <= r.height * 0.9 && !wide && box.scrollWidth <= box.clientWidth + 1) break
    }
    return
  }
  if (box && !props.dense && ['code', 'snippet'].includes(props.kind)) {      // код — найбільший, за якого найдовший рядок цілий
    for (let k = 1.36; k >= 0.995; k -= 0.04) {
      box.style.setProperty('zoom', k.toFixed(2))
      const r = box.getBoundingClientRect(), a = box.firstElementChild!.getBoundingClientRect(), b = box.lastElementChild!.getBoundingClientRect()
      const wide = [...box.querySelectorAll('pre code .line')].some(e => { const c = e.closest('pre')!.getBoundingClientRect(); return e.getBoundingClientRect().right > c.right - 24 })
      if (b.bottom - a.top <= r.height * 0.94 && !wide) break
    }
    return
  }
  const z = box?.querySelector<HTMLElement>('.dk-zoom')
  if (!box || !z || z.dataset.fixed) return
  for (let k = 1.5; k >= 0.9; k -= 0.05) {
    z.style.setProperty('--z', k.toFixed(2))
    if (box.scrollHeight <= box.clientHeight + 1) break
  }
}
onMounted(fit)
watch(active, fit)
</script>

<template>
  <section :id="`s${n}`" class="dk-cell" :class="{ cur: active }" :aria-hidden="!active && !deck.all" :aria-label="t.replaceAll('`', '')">
    <div class="dk-slide" :class="[`k-${kind}`, { side, dense }]">
      <header v-if="kind !== 'title'"><p>{{ part }}</p><h2><template v-for="(x, i) in head" :key="i"><code v-if="i % 2">{{ x }}</code><template v-else>{{ x }}</template></template></h2></header>
      <div ref="body" class="dk-body vp-doc" :style="w ? { '--w': `${w}px` } : undefined">
        <slot v-if="live" />
        <p v-else class="dk-later">Інтерактивна схема</p>
      </div>
      <footer v-if="kind !== 'title'">{{ n }}<span> / {{ total }}</span></footer>
    </div>
  </section>
</template>
