<script setup lang="ts">
/**
 * Траєкторія «ліміт і податок» асистента ФОП: Act (лише дії) проти ReAct (думка → дія → спостереження).
 * Дії й спостереження — справжні результати інструментів; думки записані для прикладу.
 * Токени й контекст кожного виклику — tools/l12_calc.py → lec12.json.
 */
import { ref, computed } from 'vue'
import data from '../../data/lec12.json'

type Step = { ctx: number; thought?: string; thought_tok?: number; tool?: string; args?: Record<string, unknown>; obs?: Record<string, unknown>; action_tok?: number; obs_tok?: number; final?: string }
const thoughts = ref(true)
const shown = ref(5)

const steps = computed(() => (thoughts.value ? data.react : data.act) as Step[])
const visible = computed(() => steps.value.slice(0, shown.value))
const sent = computed(() => visible.value.reduce((a, s) => a + s.ctx, 0))
const maxCtx = Math.max(...(data.react as Step[]).map((s) => s.ctx))
const decl = Object.values(data.decl_tok as Record<string, number>).reduce((a, b) => a + b, 0)

const brief = (o?: Record<string, unknown>) => {
  if (!o) return ''
  if ('chunk_id' in o) return `${o.chunk_id}: ${((o.lines as string[]) || []).join(' · ')}`
  if ('by_quarter' in o) return Object.entries(o.by_quarter as Record<string, number>).map(([q, v]) => `кв. ${q}: ${v.toLocaleString('uk-UA')}`).join(', ')
  if ('value' in o) return Number(o.value).toLocaleString('uk-UA')
  return JSON.stringify(o)
}
const argstr = (a?: Record<string, unknown>) => (a ? Object.values(a).map((v) => (typeof v === 'string' ? `«${v}»` : v)).join(', ') : '')
</script>

<template>
  <div class="lab">
    <div class="lab__head">
      <div>
        <div class="lab__title">ReAct на питанні про ліміт і податок</div>
        <div class="lab__sub">Дії і спостереження — справжні результати інструментів; думки записані для прикладу. Вимкніть думки — лишиться Act, той самий маршрут без пояснень.</div>
      </div>
    </div>

    <div class="lab__pills">
      <button class="lab__pill" :class="{ 'is-on': thoughts }" @click="thoughts = true">ReAct: думка → дія → спостереження</button>
      <button class="lab__pill" :class="{ 'is-on': !thoughts }" @click="thoughts = false">Act: лише дії</button>
    </div>
    <label class="lab__ctl">
      <span>Викликів моделі показано <b>{{ shown }}</b> з {{ steps.length }}</span>
      <input v-model.number="shown" type="range" min="1" :max="steps.length" step="1" />
    </label>

    <ol class="ra__list">
      <li v-for="(s, i) in visible" :key="i">
        <div class="ra__ctx"><i :style="{ width: (100 * s.ctx) / maxCtx + '%' }"></i><span>виклик {{ i + 1 }} · модель отримує {{ s.ctx }} ток.</span></div>
        <div v-if="s.thought" class="ra__row ra__t"><b>Думка</b><span>{{ s.thought }}</span><em>{{ s.thought_tok }}</em></div>
        <div v-if="s.tool" class="ra__row ra__a"><b>Дія</b><span><code>{{ s.tool }}({{ argstr(s.args) }})</code></span><em>{{ s.action_tok }}</em></div>
        <div v-if="s.tool" class="ra__row ra__o"><b>Спостереження</b><span>{{ brief(s.obs) }}</span><em>{{ s.obs_tok }}</em></div>
        <div v-if="s.final" class="ra__row ra__f"><b>Відповідь</b><span>{{ s.final }}</span></div>
      </li>
    </ol>

    <div class="lab__stats">
      <div class="lab__stat"><b>{{ sent.toLocaleString('uk-UA') }}</b><span>токенів історії надіслано за показані виклики</span></div>
      <div class="lab__stat"><b>{{ thoughts ? data.thought_tok : 0 }}</b><span>токенів займають думки</span></div>
      <div class="lab__stat is-warm"><b>+{{ decl }}</b><span>токенів оголошень інструментів у кожному виклику</span></div>
    </div>
    <p class="lab__note">Число праворуч у рядку — скільки токенів цей елемент додає в історію. Думка нічого не змінює в світі, але читається моделлю на кожному наступному кроці.</p>
  </div>
</template>

<style scoped>
.ra__list { list-style: none; padding: 0; margin: 0.6rem 0; display: flex; flex-direction: column; gap: 0.45rem; font-size: 0.8rem; }
.ra__list li { border: 1px solid var(--uk-line); border-radius: 8px; padding: 0.45rem 0.6rem; }
.ra__ctx { position: relative; font-size: 0.72rem; color: var(--vp-c-text-3); margin-bottom: 0.25rem; }
.ra__ctx i { display: block; height: 4px; background: var(--uk-accent); border-radius: 2px; margin-bottom: 0.2rem; }
.ra__row { display: grid; grid-template-columns: 7.5rem minmax(0, 1fr) 2.2rem; gap: 0.5rem; padding: 0.15rem 0; align-items: baseline; }
.ra__row b { font-weight: 600; }
.ra__row span { overflow-wrap: anywhere; }
.ra__row em { font-style: normal; text-align: right; color: var(--vp-c-text-3); font-size: 0.72rem; }
.ra__t b { color: var(--uk-accent); }
.ra__a b { color: var(--vp-c-text-1); }
.ra__o b { color: var(--uk-green); }
.ra__f { background: var(--uk-green-soft); border-radius: 6px; padding: 0.3rem 0.4rem; }
@media (max-width: 640px) { .ra__row { grid-template-columns: 1fr 2rem; } .ra__row b { grid-column: 1 / -1; } }
</style>
