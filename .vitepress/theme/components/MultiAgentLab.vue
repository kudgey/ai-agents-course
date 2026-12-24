<script setup lang="ts">
/**
 * Розбір траси мультиагентного асистента ФОП крок за кроком (лекція 16).
 * Дані — tools/l16_calc.py → lec16.json: третій блок лекції, питання про строк декларації.
 * Субагент «строки» шукає 9 разів, оркестратор відповідає датою без джерела.
 * Кожен рядок позначено: новий документ, повтор (MAST FM-1.3), порожньо,
 * кінець без відповіді (FM-1.5), неперевірена відповідь (FM-3.2).
 * Автовідтворення і повзунка немає: «Назад», «Далі», «Спочатку».
 */
import { ref, computed } from 'vue'
import data from '../../data/lec16.json'

type Flag = 'new' | 'repeat' | 'none' | 'stop' | 'unverified'
type Row = { agent: string; call: string; obs: string; flag: Flag; caption: string }
const T = (data as unknown as { trace: { task: string; rows: Row[] } }).trace
const N = T.rows.length
const i = ref(0)
const go = (k: number) => { i.value = Math.max(0, Math.min(N - 1, k)) }
const shown = computed(() => T.rows.slice(0, i.value + 1))
const cur = computed(() => T.rows[i.value])

const TAG: Record<Flag, string> = {
  new: 'новий документ',
  repeat: 'повтор · FM-1.3',
  none: 'порожньо',
  stop: 'без відповіді · FM-1.5',
  unverified: 'не перевірено · FM-3.2',
}
const count = (f: Flag) => shown.value.filter((r) => r.flag === f).length
const searches = computed(() => shown.value.filter((r) => r.call.startsWith('search_docs')).length)
function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') { go(i.value + 1); e.preventDefault() }
  if (e.key === 'ArrowLeft') { go(i.value - 1); e.preventDefault() }
}
</script>

<template>
  <div class="lab ma" tabindex="0" @keydown="onKey">
    <div class="lab__head">
      <div>
        <div class="lab__title">Траса: «{{ T.task }}»</div>
        <div class="lab__sub">Оркестратор доручив питання субагенту «строки». Натискайте «Далі»: кожен рядок — один виклик, праворуч — що він повернув і яку відмову MAST це показує.</div>
      </div>
    </div>

    <div class="lab__stats ma__stats">
      <div class="lab__stat"><b>{{ searches }}</b><span>пошуків</span></div>
      <div class="lab__stat is-green"><b>{{ count('new') }}</b><span>нових документів</span></div>
      <div class="lab__stat is-warm"><b>{{ count('repeat') }}</b><span>повторів</span></div>
      <div class="lab__stat"><b>{{ count('none') }}</b><span>без результату</span></div>
    </div>

    <ol class="ma__rows">
      <li v-for="(r, n) in shown" :key="n" :class="['ma__row', `ma--${r.flag}`, { 'is-cur': n === i }]">
        <span class="ma__agent">{{ r.agent }}</span>
        <span class="ma__call">{{ r.call }}</span>
        <span class="ma__obs">{{ r.obs }}</span>
        <span class="ma__tag">{{ TAG[r.flag] }}</span>
      </li>
    </ol>

    <div class="ma__bar">
      <button class="lab__btn" :disabled="i === 0" @click="go(i - 1)">← Назад</button>
      <span class="ma__count">{{ i + 1 }} / {{ N }}</span>
      <button class="lab__btn ma__primary" :disabled="i === N - 1" @click="go(i + 1)">Далі →</button>
      <button class="lab__btn" :disabled="i === 0" @click="go(0)">↺ Спочатку</button>
      <span class="ma__dots" aria-hidden="true"><i v-for="k in N" :key="k" :class="{ 'is-on': i === k - 1, 'is-done': i > k - 1 }" @click="go(k - 1)"></i></span>
    </div>

    <div :class="['ma__cap', `ma--${cur.flag}`]" aria-live="polite">
      <p><b>Крок {{ i + 1 }}.</b> {{ cur.caption }}</p>
    </div>
  </div>
</template>

<style scoped>
.ma:focus { outline: none; }
.ma:focus-visible { outline: 2px solid var(--uk-accent); outline-offset: 3px; }
.ma__stats { margin-top: 0.6rem; }
.ma__rows { list-style: none; margin: 0.8rem 0 0; padding: 0; display: flex; flex-direction: column; gap: 3px; }
.ma__row { display: grid; grid-template-columns: 5.4rem minmax(0, 1fr) 6.6rem 9.4rem; gap: 0.5rem; align-items: baseline; padding: 0.28rem 0.5rem; border-radius: 6px; border-left: 3px solid var(--uk-line); font-size: 0.78rem; line-height: 1.35; margin: 0; }
.ma__row.is-cur { background: var(--uk-accent-soft); }
.ma__agent { color: var(--vp-c-text-3); font-size: 0.72rem; }
.ma__call { font-family: var(--vp-font-family-mono); font-size: 0.72rem; overflow-wrap: anywhere; }
.ma__obs { font-family: var(--vp-font-family-mono); font-size: 0.72rem; color: var(--vp-c-text-2); overflow-wrap: anywhere; }
.ma__tag { font-size: 0.7rem; font-weight: 600; text-align: right; }
.ma--new { border-left-color: var(--uk-green); }
.ma--new .ma__tag { color: var(--uk-green); }
.ma--repeat, .ma--stop, .ma--unverified { border-left-color: var(--uk-warm); }
.ma--repeat .ma__tag, .ma--stop .ma__tag, .ma--unverified .ma__tag { color: var(--uk-warm); }
.ma--none .ma__tag { color: var(--vp-c-text-3); }
.ma--unverified .ma__obs { font-family: var(--vp-font-family-base); color: var(--vp-c-text-1); font-weight: 600; }
.ma__bar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; margin: 0.8rem 0 0.6rem; }
.ma__primary { background: var(--uk-accent); border-color: var(--uk-accent); color: #fff; }
.ma__primary:hover { color: #fff; opacity: 0.9; }
.ma__count { font-size: 0.8rem; color: var(--vp-c-text-2); min-width: 2.6rem; text-align: center; font-variant-numeric: tabular-nums; }
.ma__dots { display: flex; gap: 5px; align-items: center; margin-left: 0.3rem; }
.ma__dots i { width: 8px; height: 8px; border-radius: 99px; background: var(--uk-line); cursor: pointer; transition: width 0.2s, background 0.2s; }
.ma__dots i.is-done { background: color-mix(in srgb, var(--uk-accent) 45%, var(--uk-line)); }
.ma__dots i.is-on { width: 22px; background: var(--uk-accent); }
.ma__cap { position: relative; min-height: 3.4em; font-size: 0.88rem; line-height: 1.55; border: 1px solid var(--uk-line); border-radius: 10px; padding: 0.6rem 0.8rem 0.6rem 1rem; }
.ma__cap::before { content: ''; position: absolute; left: 0; top: 0.6rem; bottom: 0.6rem; width: 3px; border-radius: 3px; background: var(--uk-accent); }
.ma__cap.ma--repeat::before, .ma__cap.ma--stop::before, .ma__cap.ma--unverified::before { background: var(--uk-warm); }
.ma__cap p { margin: 0; }
.ma__cap p b { color: var(--uk-accent); }

@media (max-width: 720px) {
  .ma__row { grid-template-columns: minmax(0, 1fr) auto; }
  .ma__agent { grid-column: 1; }
  .ma__tag { grid-column: 2; grid-row: 1; }
  .ma__call, .ma__obs { grid-column: 1 / -1; }
}
</style>
