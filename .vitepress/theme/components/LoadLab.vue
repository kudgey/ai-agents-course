<script setup lang="ts">
/**
 * Одна RTX 4090 під потоком запитів асистента ФОП. Усі числа — з подієвої симуляції
 * tools/l10_calc.py (lec10.json): віджет нічого не рахує, лише показує прогін.
 * stage="2" — навантаження; stage="3" — те саме з кешем префікса; stage="4" — пік і скидання черги.
 */
import { ref, computed } from 'vue'
import data from '../../data/lec10.json'

const props = withDefaults(defineProps<{ stage?: string }>(), { stage: '2' })

type Row = { rate: number; ttft50: number; ttft95: number; tpot95: number; ok: number; inside: number; served: number; dropped: number; arrived: number; max_wait?: number }
const curves = data.curve as Record<'base' | 'cached', Row[]>
const shed = data.peak.shed as Row[]

const idx = ref(14) // 1.5 запиту за секунду
const cache = ref(props.stage === '3')
const wi = ref(6) // скидати після 0.7 с

const rows = computed(() => (cache.value ? curves.cached : curves.base))
const cur = computed(() => rows.value[idx.value])
const sat = computed(() => (cache.value ? data.sat.cached : data.sat.base))
const sh = computed(() => shed[wi.value])

const f2 = (v: number) => v.toFixed(2).replace('.', ',')
const pc = (v: number) => (v * 100).toFixed(1).replace('.', ',') + ' %'
const n0 = (v: number) => Math.round(v).toLocaleString('uk-UA')
const sec = (v: number) => (v >= 100 ? n0(v) : v >= 10 ? v.toFixed(1).replace('.', ',') : f2(v)) + ' с'

// графік: TTFT p95 від навантаження
const Wd = 560, Hd = 200, L = 44, R = 12, T = 14, B = 34, YMAX = 4
const x = (r: number) => L + (r / 2.5) * (Wd - L - R)
const y = (v: number) => T + (1 - Math.min(v, YMAX) / YMAX) * (Hd - T - B)
const path = (rs: Row[]) => rs.map((r, i) => `${i ? 'L' : 'M'}${x(r.rate).toFixed(1)},${y(r.ttft95).toFixed(1)}`).join(' ')
const ticksX = [0, 0.5, 1, 1.5, 2, 2.5]
const ticksY = [0, 1, 2, 3, 4]
</script>

<template>
  <div class="lab">
    <div class="lab__head">
      <div>
        <div class="lab__title">{{ stage === '4' ? 'Пік: 3 запити за секунду на одну картку' : 'Одна RTX 4090 під потоком запитів' }}</div>
        <div class="lab__sub" v-if="stage !== '4'">
          Годину симуляції запити приходять випадково, у середньому з обраною частотою. Лінія — пауза до першого токена, яку не перевищують 95 % запитів.
        </div>
        <div class="lab__sub" v-else>
          Запитів приходить більше, ніж картка встигає обробити. Сервер відмовляє тим, хто чекає в черзі довше за поріг.
        </div>
      </div>
    </div>

    <template v-if="stage !== '4'">
      <div class="lab__pills" v-if="stage === '3'">
        <button class="lab__pill" :class="{ 'is-on': !cache }" @click="cache = false">без кешу</button>
        <button class="lab__pill" :class="{ 'is-on': cache }" @click="cache = true">кеш system, {{ data.system }} токени</button>
      </div>
      <label class="lab__ctl">
        <span>Запитів за секунду <b>{{ f2(cur.rate) }}</b> · завантаження {{ Math.round((100 * cur.rate) / sat) }} % стелі {{ f2(sat) }}</span>
        <input v-model.number="idx" type="range" min="0" :max="rows.length - 1" step="1" />
      </label>

      <svg class="ll__chart" :viewBox="`0 0 ${Wd} ${Hd}`" role="img" aria-label="Пауза до першого токена, p95, залежно від навантаження">
        <g class="ll__grid">
          <line v-for="t in ticksY" :key="'y' + t" :x1="L" :x2="Wd - R" :y1="y(t)" :y2="y(t)" />
        </g>
        <line class="ll__slo" :x1="L" :x2="Wd - R" :y1="y(1)" :y2="y(1)" />
        <text class="ll__slot" :x="Wd - R - 4" :y="y(1) - 5" text-anchor="end">межа SLO, 1 с</text>
        <line class="ll__sat" :x1="x(sat)" :x2="x(sat)" :y1="T" :y2="Hd - B" />
        <text class="ll__slot" :x="x(sat) - 4" :y="T + 10" text-anchor="end">стеля</text>
        <path v-if="stage === '3'" class="ll__ghost" :d="path(cache ? curves.base : curves.cached)" />
        <path class="ll__line" :d="path(rows)" />
        <circle class="ll__dot" :cx="x(cur.rate)" :cy="y(cur.ttft95)" r="5" />
        <text v-for="t in ticksX" :key="'tx' + t" class="ll__tick" :x="x(t)" :y="Hd - B + 16" text-anchor="middle">{{ String(t).replace('.', ',') }}</text>
        <text v-for="t in ticksY" :key="'ty' + t" class="ll__tick" :x="L - 6" :y="y(t) + 4" text-anchor="end">{{ t === YMAX ? '≥ ' : '' }}{{ t }} с</text>
        <text v-if="cur.ttft95 > YMAX" class="ll__over" :x="x(cur.rate) - 8" :y="y(YMAX) + 16" text-anchor="end">{{ sec(cur.ttft95) }}</text>
        <text class="ll__tick" :x="(Wd + L) / 2" :y="Hd - 2" text-anchor="middle">запитів за секунду</text>
      </svg>

      <div class="lab__stats">
        <div class="lab__stat" :class="cur.ttft95 > 1 ? 'is-warm' : 'is-green'"><b>{{ sec(cur.ttft95) }}</b><span>перший токен, p95 (медіана {{ sec(cur.ttft50) }})</span></div>
        <div class="lab__stat" :class="cur.tpot95 > 50 ? 'is-warm' : ''"><b>{{ cur.tpot95.toFixed(1).replace('.', ',') }} мс</b><span>на токен, p95</span></div>
        <div class="lab__stat" :class="cur.ok < 0.95 ? 'is-warm' : 'is-green'"><b>{{ pc(cur.ok) }}</b><span>запитів у межах SLO</span></div>
        <div class="lab__stat"><b>{{ cur.inside.toFixed(1).replace('.', ',') }}</b><span>запитів усередині в середньому, місць у кеші {{ data.slots }}</span></div>
      </div>
    </template>

    <template v-else>
      <label class="lab__ctl">
        <span>Відмовляти, якщо запит чекає в черзі довше <b>{{ f2(sh.max_wait ?? 0) }} с</b></span>
        <input v-model.number="wi" type="range" min="0" :max="shed.length - 1" step="1" />
      </label>
      <div class="ll__bar">
        <span class="ll__served" :style="{ width: (100 * sh.served) / sh.arrived + '%' }">обслужено {{ n0(sh.served) }}</span>
        <span class="ll__dropped" :style="{ width: (100 * sh.dropped) / sh.arrived + '%' }">відмова {{ n0(sh.dropped) }}</span>
      </div>
      <div class="lab__stats">
        <div class="lab__stat" :class="sh.ttft95 > 1 ? 'is-warm' : 'is-green'"><b>{{ sec(sh.ttft95) }}</b><span>перший токен, p95, в обслужених</span></div>
        <div class="lab__stat" :class="sh.ok < 0.95 ? 'is-warm' : 'is-green'"><b>{{ pc(sh.ok) }}</b><span>обслужених у межах SLO</span></div>
        <div class="lab__stat"><b>{{ Math.round((100 * sh.dropped) / sh.arrived) }} %</b><span>отримали відмову одразу</span></div>
      </div>
      <p class="lab__note">
        Без порогу картка обслуговує всіх, але черга росте всю годину: перший токен у 95 % запитів приходить через {{ n0(data.peak.over.ttft95) }} с.
      </p>
    </template>
  </div>
</template>

<style scoped>
.ll__chart { width: 100%; height: auto; display: block; margin: 0.6rem 0 0.2rem; }
.ll__grid line { stroke: var(--uk-line); stroke-width: 1; }
.ll__slo { stroke: var(--uk-warm); stroke-width: 1.5; stroke-dasharray: 5 4; }
.ll__sat { stroke: var(--vp-c-text-3); stroke-width: 1; stroke-dasharray: 2 3; }
.ll__slot { font-size: 11px; fill: var(--vp-c-text-2); }
.ll__tick { font-size: 11px; fill: var(--vp-c-text-2); }
.ll__over { font-size: 12px; font-weight: 600; fill: var(--uk-warm); }
.ll__line { fill: none; stroke: var(--uk-accent); stroke-width: 2.5; stroke-linejoin: round; }
.ll__ghost { fill: none; stroke: var(--vp-c-text-3); stroke-width: 1.5; stroke-dasharray: 4 3; }
.ll__dot { fill: var(--uk-accent); stroke: var(--vp-c-bg); stroke-width: 2; }
.ll__bar { display: flex; height: 1.9rem; border-radius: 8px; overflow: hidden; margin: 0.8rem 0 0.4rem; font-size: 0.74rem; background: var(--uk-fill); }
.ll__bar span { display: flex; align-items: center; padding: 0 0.5rem; white-space: nowrap; overflow: hidden; box-sizing: border-box; color: var(--vp-c-bg); transition: width 0.15s; }
.ll__served { background: var(--uk-green); }
.ll__dropped { background: var(--uk-warm); }
</style>
