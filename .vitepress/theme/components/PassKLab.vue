<script setup lang="ts">
/**
 * pass@k і pass^k на п'яти прогонах асистента ФОП (лекція 17).
 * Дані — tools/l17_calc.py → lec17.json: блок 3 лекції з тим самим зерном,
 * кожен із 8 прогонів кожної задачі записано окремо (який виклик моделі впав на 429).
 * Крок — значення k від 1 до 8; політика повторів — три кнопки. Повзунка немає.
 */
import { ref, computed } from 'vue'
import data from '../../data/lec17.json'

type Trial = { ok: boolean; failed_call: number | null; n429: number; logic: boolean }
type Task = { name: string; model_calls: number; right: boolean; trials: Trial[]; c: number; hat: number[]; at: number[] }
type Policy = { retries: number; tasks: Task[]; hat: number[]; at: number[] }
const D = (data as unknown as { passk: { N: number; p429: number; policies: Policy[] } }).passk
const N = D.N
const k = ref(1)
const pi = ref(0)
const go = (v: number) => { k.value = Math.max(1, Math.min(N, v)) }
const P = computed(() => D.policies[pi.value])
const f2 = (v: number) => v.toFixed(2)
const RETRY = ['без повторів', '1 повтор', '2 повтори']

const cellTitle = (t: Trial, j: number) =>
  t.logic ? `прогін ${j + 1}: неправильна відповідь — провалений грейдер`
    : t.ok ? `прогін ${j + 1}: успіх${t.n429 ? `, 429 було ${t.n429} раз(и), повтори врятували` : ''}`
      : `прогін ${j + 1}: виклик моделі № ${t.failed_call} не пройшов після всіх повторів`

const caption = computed(() => {
  const h = P.value.hat[k.value - 1], a = P.value.at[k.value - 1]
  if (k.value === 1) return `При k = 1 обидві метрики однакові: це середня частка успішних прогонів, ${f2(h)}. Червоні клітинки з номером — прогін упав на 429 на цьому виклику моделі; сірі — задача логічно неправильна.`
  if (k.value === N) return `k = ${N}: pass^${N} = ${f2(h)} — частка задач, що пройшли всі вісім прогонів. pass@${N} = ${f2(a)} — частка задач, що пройшли хоч один. Дві сірі задачі не проходить жодна політика повторів.`
  return `k = ${k.value}: pass^k = ${f2(h)} — оцінка того, що ${k.value} випадкових прогонів задачі всі успішні; pass@k = ${f2(a)} — хоч один успішний. Що більше k, то сильніше вони розходяться.`
})
function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') { go(k.value + 1); e.preventDefault() }
  if (e.key === 'ArrowLeft') { go(k.value - 1); e.preventDefault() }
}
</script>

<template>
  <div class="lab pk" tabindex="0" @keydown="onKey">
    <div class="lab__head">
      <div>
        <div class="lab__title">pass@k і pass^k: вісім прогонів кожної задачі</div>
        <div class="lab__sub">Сервер моделі відмовляє {{ Math.round(D.p429 * 100) }} % запитів кодом 429 (лекція 10). Оберіть політику повторів і натискайте «Далі»: k росте від 1 до {{ N }}. pass^k рахується за всіма вісьмома прогонами — як імовірність, що k випадково вибраних прогонів усі успішні.</div>
      </div>
    </div>

    <div class="lab__pills pk__pol">
      <button v-for="(r, n) in RETRY" :key="n" :class="['lab__pill', { 'is-on': pi === n }]" @click="pi = n">{{ r }}</button>
    </div>

    <div class="pk__grid">
      <div class="pk__row pk__hdr">
        <span>задача</span>
        <span class="pk__cells"><i v-for="j in N" :key="j">{{ j }}</i></span>
        <span class="pk__num">c / {{ N }}</span><span class="pk__num">pass@k</span><span class="pk__num">pass^k</span>
      </div>
      <div v-for="t in P.tasks" :key="t.name" class="pk__row">
        <span class="pk__name">{{ t.name }}<small>{{ t.model_calls }} викл. моделі</small></span>
        <span class="pk__cells">
          <b v-for="(tr, j) in t.trials" :key="j" :title="cellTitle(tr, j)"
             :class="tr.logic ? 'is-logic' : tr.ok ? 'is-ok' : 'is-fail'">{{ tr.logic ? '–' : tr.ok ? '✓' : tr.failed_call }}</b>
        </span>
        <span class="pk__num">{{ t.c }}</span>
        <span class="pk__num">{{ f2(t.at[k - 1]) }}</span>
        <span class="pk__num pk__hat">{{ f2(t.hat[k - 1]) }}</span>
      </div>
    </div>

    <div class="lab__stats">
      <div class="lab__stat"><b>{{ f2(P.hat[0]) }}</b><span>середня частка успіху</span></div>
      <div class="lab__stat is-green"><b>{{ f2(P.at[k - 1]) }}</b><span>pass@{{ k }}</span></div>
      <div class="lab__stat is-warm"><b>{{ f2(P.hat[k - 1]) }}</b><span>pass^{{ k }}</span></div>
    </div>

    <div class="pk__bar">
      <button class="lab__btn" :disabled="k === 1" @click="go(k - 1)">← Назад</button>
      <span class="pk__count">k = {{ k }}</span>
      <button class="lab__btn pk__primary" :disabled="k === N" @click="go(k + 1)">Далі →</button>
      <button class="lab__btn" :disabled="k === 1" @click="go(1)">↺ Спочатку</button>
    </div>

    <div class="pk__cap" aria-live="polite"><p>{{ caption }}</p></div>
  </div>
</template>

<style scoped>
.pk:focus { outline: none; }
.pk:focus-visible { outline: 2px solid var(--uk-accent); outline-offset: 3px; }
.pk__pol { margin-top: 0.6rem; }
.pk__grid { margin-top: 0.8rem; display: flex; flex-direction: column; gap: 4px; font-size: 0.8rem; }
.pk__row { display: grid; grid-template-columns: minmax(0, 1.3fr) auto 3.2rem 3.6rem 3.6rem; gap: 0.5rem; align-items: center; }
.pk__hdr { font-size: 0.7rem; color: var(--vp-c-text-3); }
.pk__name { line-height: 1.25; }
.pk__name small { display: block; font-size: 0.68rem; color: var(--vp-c-text-3); }
.pk__cells { display: flex; gap: 3px; }
.pk__cells i, .pk__cells b { width: 1.55rem; text-align: center; font-style: normal; }
.pk__cells i { font-size: 0.68rem; color: var(--vp-c-text-3); border-bottom: 2px solid transparent; }
.pk__cells b { height: 1.55rem; line-height: 1.55rem; border-radius: 5px; font-size: 0.72rem; font-weight: 600; transition: opacity 0.2s; }
.pk__cells b.is-ok { background: var(--uk-green-soft); color: var(--uk-green); }
.pk__cells b.is-fail { background: var(--uk-warm-soft); color: var(--uk-warm); }
.pk__cells b.is-logic { background: var(--uk-fill); color: var(--vp-c-text-3); }
.pk__num { text-align: right; font-family: var(--vp-font-family-mono); font-size: 0.76rem; font-variant-numeric: tabular-nums; }
.pk__hat { color: var(--uk-warm); font-weight: 600; }
.pk__bar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; margin: 0.8rem 0 0.6rem; }
.pk__primary { background: var(--uk-accent); border-color: var(--uk-accent); color: #fff; }
.pk__primary:hover { color: #fff; opacity: 0.9; }
.pk__count { font-size: 0.85rem; min-width: 3rem; text-align: center; font-family: var(--vp-font-family-mono); }
.pk__cap { position: relative; min-height: 3.4em; font-size: 0.88rem; line-height: 1.55; border: 1px solid var(--uk-line); border-radius: 10px; padding: 0.6rem 0.8rem 0.6rem 1rem; }
.pk__cap::before { content: ''; position: absolute; left: 0; top: 0.6rem; bottom: 0.6rem; width: 3px; border-radius: 3px; background: var(--uk-accent); }
.pk__cap p { margin: 0; }

@media (max-width: 720px) {
  .pk__row { grid-template-columns: minmax(0, 1fr) 2.6rem 3.2rem 3.2rem; }
  .pk__cells { grid-column: 1 / -1; grid-row: 2; }
  .pk__hdr .pk__cells { display: none; }
  .pk__cells i, .pk__cells b { width: 1.45rem; }
}
</style>
