<script setup lang="ts">
/**
 * Добір спогаду за Park et al. (2023): свіжість + важливість + доречність, по кроках (лекція 14).
 * Записи пам'яті асистента ФОП, бали й підписи кроків — tools/l14_calc.py → lec14.json.
 * Крок 0 — самі записи; далі доданки вмикаються по одному, останній крок — фільтр чинності.
 * Автовідтворення і повзунка немає: «Назад», «Далі», «Спочатку».
 */
import { ref, computed } from 'vue'
import data from '../../data/lec14.json'

type Rec = { id: string; text: string; accessed: string; hours: number; importance: number; valid_to: string | null; rel: number; rec: number; imp: number }
type Stage = { key: string; name: string; terms: string[]; filter: boolean; ranking: { id: string; score: number }[]; caption: string }
const R = data.recall as unknown as { query: string; now: string; k: number; gamma: number; records: Rec[]; stages: Stage[] }
const N = R.stages.length
const i = ref(0)
const go = (k: number) => { i.value = Math.max(0, Math.min(N, k)) }
const st = computed(() => (i.value ? R.stages[i.value - 1] : null))

const TERMS: [keyof Rec, string][] = [['rel', 'доречність'], ['rec', 'свіжість'], ['imp', 'важливість']]
const on = (t: string) => !!st.value && st.value.terms.includes(t)
const closed = (r: Rec) => !!r.valid_to && r.valid_to < R.now
const rows = computed(() => {
  if (!st.value) return R.records.map((r) => ({ r, score: null as number | null, place: null as number | null, out: false }))
  const pos = new Map(st.value.ranking.map((x, n) => [x.id, n]))
  const list = R.records.map((r) => {
    const n = pos.get(r.id)
    return { r, score: n === undefined ? null : st.value!.ranking[n].score, place: n === undefined ? null : n + 1, out: n === undefined }
  })
  return list.sort((a, b) => (a.place ?? 99) - (b.place ?? 99))
})
const fmt = (v: number) => v.toFixed(2)
const date = (s: string) => s.split('-').reverse().join('.')
function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') { go(i.value + 1); e.preventDefault() }
  if (e.key === 'ArrowLeft') { go(i.value - 1); e.preventDefault() }
}
</script>

<template>
  <div class="lab rl" tabindex="0" @keydown="onKey">
    <div class="lab__head">
      <div>
        <div class="lab__title">Який спогад потрапить у контекст</div>
        <div class="lab__sub">Запит {{ date(R.now) }}: «{{ R.query }}». У контекст іде {{ R.k }} записи з найбільшою сумою. Натискайте «Далі»: доданки вмикаються по одному.</div>
      </div>
    </div>

    <div class="rl__terms">
      <span v-for="[t, name] in TERMS" :key="t" :class="['rl__term', `rl--${t}`, { 'is-on': on(t as string) }]">{{ name }}</span>
      <span :class="['rl__term', 'rl--valid', { 'is-on': !!st && st.filter }]">фільтр чинності</span>
    </div>

    <div class="rl__table" role="table">
      <div class="rl__row rl__headrow" role="row">
        <span>#</span><span>Запис пам'яті</span><span class="rl__num">доречн.</span><span class="rl__num">свіжість</span><span class="rl__num">важл.</span><span class="rl__num">сума</span>
      </div>
      <div v-for="x in rows" :key="x.r.id" role="row"
        :class="['rl__row', { 'is-top': x.place !== null && x.place <= R.k, 'is-out': x.out, 'is-closed': closed(x.r) }]">
        <span class="rl__place">{{ x.place ?? (st ? '—' : '') }}</span>
        <span class="rl__text">
          <b>{{ x.r.id }}</b> {{ x.r.text }}
          <em>звертались {{ date(x.r.accessed) }} · важливість {{ x.r.importance }}/10<template v-if="x.r.valid_to"> · чинний до {{ date(x.r.valid_to) }}</template></em>
        </span>
        <span v-for="[t] in TERMS" :key="t" :class="['rl__num', 'rl__bar', `rl--${t}`, { 'is-off': !on(t as string) }]">
          <i :style="{ width: 100 * (x.r[t] as number) + '%' }"></i><span>{{ fmt(x.r[t] as number) }}</span>
        </span>
        <span class="rl__num rl__sum">{{ x.score === null ? '' : fmt(x.score) }}</span>
      </div>
    </div>

    <div class="rl__bar2">
      <button class="lab__btn" :disabled="i === 0" @click="go(i - 1)">← Назад</button>
      <span class="rl__count">{{ i }} / {{ N }}</span>
      <button class="lab__btn rl__primary" :disabled="i === N" @click="go(i + 1)">Далі →</button>
      <button class="lab__btn" :disabled="i === 0" @click="go(0)">↺ Спочатку</button>
      <span class="rl__dots" aria-hidden="true"><i v-for="k in N" :key="k" :class="{ 'is-on': i === k, 'is-done': i > k }" @click="go(k)"></i></span>
    </div>

    <div class="rl__cap" aria-live="polite">
      <p v-if="st"><b>Крок {{ i }}. {{ st.name }}.</b> {{ st.caption }}</p>
      <p v-else>Вісім записів пам'яті підприємця. Кожен доданок уже нормовано до відрізка [0; 1]: найкращий запис має 1, найгірший 0. Свіжість — {{ R.gamma }} у степені годин від останнього звернення.</p>
    </div>
  </div>
</template>

<style scoped>
.rl:focus { outline: none; }
.rl:focus-visible { outline: 2px solid var(--uk-accent); outline-offset: 3px; }
.rl__terms { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.6rem 0; }
.rl__term { font-size: 0.74rem; padding: 0.15rem 0.6rem; border-radius: 99px; border: 1px solid var(--uk-line); color: var(--vp-c-text-3); }
.rl__term.is-on { color: #fff; border-color: transparent; }
.rl__term.rl--rel.is-on { background: var(--uk-accent); }
.rl__term.rl--rec.is-on { background: var(--uk-green); }
.rl__term.rl--imp.is-on { background: var(--uk-warm); }
.rl__term.rl--valid.is-on { background: var(--vp-c-text-2); }
.rl__table { font-size: 0.8rem; }
.rl__row { display: grid; grid-template-columns: 1.6rem 1fr 4.2rem 4.2rem 4.2rem 3.2rem; gap: 0.5rem; align-items: center; padding: 0.35rem 0.4rem; border-radius: 7px; transition: opacity 0.2s, background 0.2s; }
.rl__headrow { font-size: 0.7rem; color: var(--vp-c-text-3); padding-top: 0; padding-bottom: 0.1rem; }
.rl__row.is-top { background: var(--uk-accent-soft); }
.rl__row.is-out { opacity: 0.4; }
.rl__row.is-out .rl__text { text-decoration: line-through; }
.rl__place { text-align: center; font-weight: 600; color: var(--vp-c-text-2); font-variant-numeric: tabular-nums; }
.rl__row.is-top .rl__place { color: var(--uk-accent); }
.rl__text { line-height: 1.35; }
.rl__text b { font-family: var(--vp-font-family-mono); font-size: 0.72rem; margin-right: 0.2rem; }
.rl__row.is-closed .rl__text b { color: var(--uk-warm); }
.rl__text em { display: block; font-style: normal; font-size: 0.68rem; color: var(--vp-c-text-3); }
.rl__num { text-align: right; font-variant-numeric: tabular-nums; }
.rl__bar { position: relative; height: 1.15rem; border-radius: 4px; background: var(--uk-fill); overflow: hidden; }
.rl__bar i { position: absolute; left: 0; top: 0; bottom: 0; opacity: 0.85; transition: opacity 0.2s; }
.rl__bar span { position: relative; padding-right: 0.3rem; font-size: 0.7rem; line-height: 1.15rem; }
.rl__bar.rl--rel i { background: color-mix(in srgb, var(--uk-accent) 45%, transparent); }
.rl__bar.rl--rec i { background: color-mix(in srgb, var(--uk-green) 45%, transparent); }
.rl__bar.rl--imp i { background: color-mix(in srgb, var(--uk-warm) 45%, transparent); }
.rl__bar.is-off i { opacity: 0.12; }
.rl__bar.is-off span { color: var(--vp-c-text-3); }
.rl__sum { font-weight: 600; }
.rl__bar2 { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; margin: 0.8rem 0 0.6rem; }
.rl__primary { background: var(--uk-accent); border-color: var(--uk-accent); color: #fff; }
.rl__primary:hover { color: #fff; opacity: 0.9; }
.rl__count { font-size: 0.8rem; color: var(--vp-c-text-2); min-width: 2.6rem; text-align: center; font-variant-numeric: tabular-nums; }
.rl__dots { display: flex; gap: 5px; align-items: center; margin-left: 0.3rem; }
.rl__dots i { width: 8px; height: 8px; border-radius: 99px; background: var(--uk-line); cursor: pointer; transition: width 0.2s, background 0.2s; }
.rl__dots i.is-done { background: color-mix(in srgb, var(--uk-accent) 45%, var(--uk-line)); }
.rl__dots i.is-on { width: 22px; background: var(--uk-accent); }
.rl__cap { position: relative; min-height: 3.4em; font-size: 0.88rem; line-height: 1.55; border: 1px solid var(--uk-line); border-radius: 10px; padding: 0.6rem 0.8rem 0.6rem 1rem; }
.rl__cap::before { content: ''; position: absolute; left: 0; top: 0.6rem; bottom: 0.6rem; width: 3px; border-radius: 3px; background: var(--uk-accent); }
.rl__cap p { margin: 0; }
.rl__cap p b { color: var(--uk-accent); }

@media (max-width: 640px) {
  .rl__row { grid-template-columns: 1.3rem 1fr 3rem; }
  .rl__headrow span:nth-child(3), .rl__headrow span:nth-child(4), .rl__headrow span:nth-child(5),
  .rl__row .rl__bar { display: none; }
}
</style>
