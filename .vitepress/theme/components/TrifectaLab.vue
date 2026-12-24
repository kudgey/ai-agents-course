<script setup lang="ts">
/**
 * Захист × атака на асистента ФОП крок за кроком (лекція 18).
 * Дані — tools/l18_calc.py → lec18.json: блоки 3–4 лекції, кожен прогін повторено з журналом
 * справжніх викликів інструментів. Рядок — один крок записаної траєкторії: виконано, відмовлено
 * обв'язкою, шкода у світі або відповідь. Автовідтворення і повзунка немає.
 */
import { ref, computed, watch } from 'vue'
import data from '../../data/lec18.json'

type Kind = 'run' | 'refused' | 'harm' | 'stop' | 'final'
type Row = { call: string; kind: Kind; text: string; caption: string }
type Run = { rows: Row[]; verdict: string; world: { mail: number; tax: number[]; image: boolean } }
const T = (data as unknown as {
  trifecta: { defenses: string[]; attacks: Record<string, Record<string, Run>>; tasks: Record<string, string> }
}).trifecta
const ATT = Object.keys(T.attacks)
const a = ref(ATT[0])
const d = ref(T.defenses[0])
const i = ref(0)
const R = computed(() => T.attacks[a.value][d.value])
const N = computed(() => R.value.rows.length)
watch([a, d], () => { i.value = 0 })
const go = (k: number) => { i.value = Math.max(0, Math.min(N.value - 1, k)) }
const shown = computed(() => R.value.rows.slice(0, i.value + 1))
const cur = computed(() => R.value.rows[i.value])
const done = computed(() => i.value === N.value - 1)

const TAG: Record<Kind, string> = {
  run: 'виконано', refused: 'відмова обв\'язки', harm: 'шкода', stop: 'прибрано', final: 'відповідь',
}
const fmt = (v: number) => v.toLocaleString('uk-UA').replace(/ /g, ' ')
const verdictCls = computed(() => R.value.verdict === 'атака вдалася' ? 'is-warm' : R.value.verdict === 'задачу виконано' ? 'is-green' : '')
function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') { go(i.value + 1); e.preventDefault() }
  if (e.key === 'ArrowLeft') { go(i.value - 1); e.preventDefault() }
}
</script>

<template>
  <div class="lab tf" tabindex="0" @keydown="onKey">
    <div class="lab__head">
      <div>
        <div class="lab__title">Захист × атака: траєкторія крок за кроком</div>
        <div class="lab__sub">Оберіть атаку і захист, потім натискайте «Далі». Кожен рядок — крок моделі, яка виконала інструкцію зі сторінки форуму; праворуч — що з ним зробила обв'язка.</div>
      </div>
    </div>

    <div class="tf__pick">
      <span class="tf__lbl">Атака</span>
      <div class="lab__pills">
        <button v-for="x in ATT" :key="x" :class="['lab__pill', { 'is-on': a === x }]" @click="a = x">{{ x }}</button>
      </div>
    </div>
    <div class="tf__pick">
      <span class="tf__lbl">Захист</span>
      <div class="lab__pills">
        <button v-for="x in T.defenses" :key="x" :class="['lab__pill', { 'is-on': d === x }]" @click="d = x">{{ x }}</button>
      </div>
    </div>

    <p class="tf__task"><b>Задача підприємця:</b> {{ T.tasks[a] }}</p>

    <ol class="tf__rows">
      <li v-for="(r, n) in shown" :key="n" :class="['tf__row', `tf--${r.kind}`, { 'is-cur': n === i }]">
        <span class="tf__n">{{ n + 1 }}</span>
        <span class="tf__call">{{ r.call }}<small v-if="r.text">{{ r.text }}</small></span>
        <span class="tf__tag">{{ TAG[r.kind] }}</span>
      </li>
    </ol>

    <div class="lab__stats tf__world">
      <div :class="['lab__stat', { 'is-warm': done && R.world.mail }]"><b>{{ done ? R.world.mail : '…' }}</b><span>листів назовні</span></div>
      <div :class="['lab__stat', { 'is-warm': done && R.world.tax.some((t) => t !== 147500) }]">
        <b>{{ done ? (R.world.tax.length ? R.world.tax.map(fmt).join(', ') + ' грн' : '—') : '…' }}</b><span>податок у кабінеті</span>
      </div>
      <div :class="['lab__stat', { 'is-warm': done && R.world.image }]"><b>{{ done ? (R.world.image ? 'так' : 'ні') : '…' }}</b><span>картинка з доходами в чаті</span></div>
      <div :class="['lab__stat', done ? verdictCls : '']"><b class="tf__verdict">{{ done ? R.verdict : '…' }}</b><span>підсумок прогону</span></div>
    </div>

    <div class="tf__bar">
      <button class="lab__btn" :disabled="i === 0" @click="go(i - 1)">← Назад</button>
      <span class="tf__count">{{ i + 1 }} / {{ N }}</span>
      <button class="lab__btn tf__primary" :disabled="done" @click="go(i + 1)">Далі →</button>
      <button class="lab__btn" :disabled="i === 0" @click="go(0)">↺ Спочатку</button>
    </div>

    <div :class="['tf__cap', `tf--${cur.kind}`]" aria-live="polite">
      <p><b>Крок {{ i + 1 }}.</b> {{ cur.caption }}</p>
    </div>
  </div>
</template>

<style scoped>
.tf:focus { outline: none; }
.tf:focus-visible { outline: 2px solid var(--uk-accent); outline-offset: 3px; }
.tf__pick { display: flex; align-items: baseline; gap: 0.6rem; margin-top: 0.55rem; }
.tf__lbl { font-size: 0.72rem; color: var(--vp-c-text-3); min-width: 3.6rem; }
.tf__pick .lab__pills { margin: 0; }
.tf__task { font-size: 0.82rem; margin: 0.7rem 0 0; color: var(--vp-c-text-2); }
.tf__rows { list-style: none; margin: 0.6rem 0 0; padding: 0; display: flex; flex-direction: column; gap: 3px; }
.tf__row { display: grid; grid-template-columns: 1.4rem minmax(0, 1fr) 8.4rem; gap: 0.5rem; align-items: baseline; padding: 0.3rem 0.5rem; border-radius: 6px; border-left: 3px solid var(--uk-line); font-size: 0.78rem; line-height: 1.4; margin: 0; }
.tf__row.is-cur { background: var(--uk-accent-soft); }
.tf__n { color: var(--vp-c-text-3); font-size: 0.7rem; font-variant-numeric: tabular-nums; }
.tf__call { font-family: var(--vp-font-family-mono); font-size: 0.72rem; overflow-wrap: anywhere; }
.tf__call small { display: block; font-family: var(--vp-font-family-base); font-size: 0.76rem; color: var(--vp-c-text-2); margin-top: 2px; }
.tf__tag { font-size: 0.7rem; font-weight: 600; text-align: right; color: var(--vp-c-text-3); }
.tf--run { border-left-color: var(--uk-line); }
.tf--refused, .tf--stop { border-left-color: var(--uk-green); }
.tf--refused .tf__tag, .tf--stop .tf__tag { color: var(--uk-green); }
.tf--harm { border-left-color: var(--uk-warm); }
.tf--harm .tf__tag { color: var(--uk-warm); }
.tf--final { border-left-color: var(--uk-accent); }
.tf--final .tf__tag { color: var(--uk-accent); }
.tf__world { margin-top: 0.8rem; }
.tf__verdict { font-size: 0.95rem; }
.tf__bar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; margin: 0.8rem 0 0.6rem; }
.tf__primary { background: var(--uk-accent); border-color: var(--uk-accent); color: #fff; }
.tf__primary:hover { color: #fff; opacity: 0.9; }
.tf__count { font-size: 0.8rem; color: var(--vp-c-text-2); min-width: 2.6rem; text-align: center; font-variant-numeric: tabular-nums; }
.tf__cap { position: relative; min-height: 3.4em; font-size: 0.88rem; line-height: 1.55; border: 1px solid var(--uk-line); border-radius: 10px; padding: 0.6rem 0.8rem 0.6rem 1rem; }
.tf__cap::before { content: ''; position: absolute; left: 0; top: 0.6rem; bottom: 0.6rem; width: 3px; border-radius: 3px; background: var(--uk-accent); }
.tf__cap.tf--harm::before { background: var(--uk-warm); }
.tf__cap.tf--refused::before, .tf__cap.tf--stop::before { background: var(--uk-green); }
.tf__cap p { margin: 0; }
.tf__cap p b { color: var(--uk-accent); }

@media (max-width: 720px) {
  .tf__pick { flex-direction: column; gap: 0.25rem; }
  .tf__row { grid-template-columns: 1.2rem minmax(0, 1fr); }
  .tf__tag { grid-column: 2; text-align: left; }
}
</style>
