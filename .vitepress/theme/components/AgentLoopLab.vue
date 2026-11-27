<script setup lang="ts">
/**
 * Цикл агента ФОП крок за кроком. Траєкторії записані (tools/l11_calc.py → lec11.json):
 * кожне спостереження — справжній результат інструмента на корпусі лекцій 07–08.
 * Запобіжники застосовує віджет — ті самі правила, що в коді циклу на сторінці.
 */
import { ref, computed } from 'vue'
import data from '../../data/lec11.json'

type Step = { tool?: string; args?: Record<string, unknown>; obs?: Record<string, unknown>; new?: boolean; ctx: number; final?: string }
const KEYS = [
  { key: 'limit', label: 'ліміт і податок' },
  { key: 'deadline', label: 'строк декларації' },
  { key: 'draft', label: 'чернетка декларації' },
] as const
const task = ref<'limit' | 'deadline' | 'draft'>('deadline')
const maxCalls = ref(data.max_calls)
const detector = ref(true)
const approve = ref(false)

const steps = computed(() => data.tasks[task.value].steps as Step[])

// той самий порядок перевірок, що в run() на сторінці
const run = computed(() => {
  let calls = 0, stale = 0, sent = 0
  const shown: { s: Step; i: number }[] = []
  for (const [i, s] of steps.value.entries()) {
    sent += s.ctx
    if (s.final) { shown.push({ s, i }); return { shown, why: 'готова відповідь', ok: true, calls, sent } }
    if (calls === maxCalls.value) return { shown, why: `вичерпано бюджет: ${maxCalls.value} викликів`, ok: false, calls, sent }
    if (s.tool === 'draft_declaration' && !approve.value) return { shown, why: 'draft_declaration чекає підтвердження людини', ok: false, calls, sent }
    calls++
    stale = s.new ? 0 : stale + 1
    shown.push({ s, i })
    if (detector.value && stale === 2) return { shown, why: 'два кроки поспіль без нових даних', ok: false, calls, sent }
  }
  return { shown, why: 'траєкторія скінчилась', ok: false, calls, sent }
})

const brief = (o: Record<string, unknown> | undefined) => {
  if (!o) return ''
  if ('chunk_id' in o) return `${o.chunk_id}: ${((o.lines as string[]) || []).join(' · ') || '—'}`
  if ('by_quarter' in o) return Object.entries(o.by_quarter as Record<string, number>).map(([q, v]) => `кв. ${q}: ${v.toLocaleString('uk-UA')}`).join(', ')
  if ('value' in o) return String(o.value)
  return JSON.stringify(o)
}
const argstr = (a: Record<string, unknown> | undefined) => (a ? Object.values(a).map((v) => (typeof v === 'string' ? `«${v}»` : v)).join(', ') : '')
const maxCtx = computed(() => Math.max(...steps.value.map((s) => s.ctx)))
</script>

<template>
  <div class="lab">
    <div class="lab__head">
      <div>
        <div class="lab__title">Цикл агента ФОП із запобіжниками</div>
        <div class="lab__sub">
          Ходи моделі записані заздалегідь, а інструменти справжні: пошук по роз'ясненнях ДПС і ПКУ, книга доходів, калькулятор. Зупиняє цикл код, а не прохання в промпті.
        </div>
      </div>
    </div>

    <div class="lab__pills">
      <button v-for="t in KEYS" :key="t.key" class="lab__pill" :class="{ 'is-on': task === t.key }" @click="task = t.key">{{ t.label }}</button>
    </div>
    <p class="al__q">«{{ data.tasks[task].question }}»</p>

    <label class="lab__ctl">
      <span>Бюджет викликів інструментів <b>{{ maxCalls }}</b></span>
      <input v-model.number="maxCalls" type="range" min="1" max="8" step="1" />
    </label>
    <div class="lab__pills">
      <button class="lab__pill" :class="{ 'is-on': detector }" @click="detector = !detector">детектор повтору {{ detector ? 'увімкнено' : 'вимкнено' }}</button>
      <button class="lab__pill" :class="{ 'is-on': approve }" @click="approve = !approve">людина {{ approve ? 'підтверджує' : 'не підтверджує' }} чернетку</button>
    </div>

    <ol class="al__list">
      <li v-for="{ s, i } in run.shown" :key="i" :class="{ 'is-final': s.final, 'is-old': s.new === false }">
        <div class="al__row">
          <span class="al__tool">{{ s.final ? 'відповідь' : s.tool }}<span class="al__args" v-if="!s.final">({{ argstr(s.args) }})</span></span>
          <span class="al__ctx"><i :style="{ width: (3.2 * s.ctx) / maxCtx + 'rem' }"></i>{{ s.ctx }} ток.</span>
        </div>
        <div class="al__obs">{{ s.final ? s.final : brief(s.obs) }}<em v-if="s.new === false"> — вже бачене</em></div>
      </li>
    </ol>

    <div class="lab__stats">
      <div class="lab__stat" :class="run.ok ? 'is-green' : 'is-warm'"><b>{{ run.ok ? 'відповідь' : 'зупинка' }}</b><span>{{ run.why }}</span></div>
      <div class="lab__stat"><b>{{ run.calls }}</b><span>викликів інструментів</span></div>
      <div class="lab__stat"><b>{{ run.sent.toLocaleString('uk-UA') }}</b><span>токенів надіслано моделі разом</span></div>
    </div>
    <p class="lab__note">Смужка праворуч — скільки токенів модель отримує на цьому кроці: уся історія щоразу йде заново, тож кожен наступний крок дорожчий за попередній.</p>
  </div>
</template>

<style scoped>
.al__q { font-size: 0.86rem; color: var(--vp-c-text-2); margin: 0.2rem 0 0.6rem; font-style: italic; }
.al__list { list-style: decimal; padding-left: 1.4rem; margin: 0.6rem 0; font-size: 0.8rem; }
.al__list li { margin: 0.35rem 0; padding: 0.35rem 0.5rem; border-radius: 6px; background: var(--uk-fill); }
.al__list li.is-old { background: var(--uk-warm-soft); }
.al__list li.is-final { background: var(--uk-green-soft); }
.al__row { display: flex; justify-content: space-between; gap: 0.6rem; align-items: center; }
.al__tool { font-family: var(--vp-font-family-mono); font-weight: 600; overflow-wrap: anywhere; }
.al__args { font-weight: 400; color: var(--vp-c-text-2); }
.al__ctx { position: relative; flex: none; width: 6.5rem; font-size: 0.72rem; text-align: right; color: var(--vp-c-text-2); }
.al__ctx i { position: absolute; left: 0; top: 50%; height: 4px; margin-top: -2px; background: var(--uk-accent); border-radius: 2px; }
.al__obs { color: var(--vp-c-text-2); margin-top: 0.15rem; overflow-wrap: anywhere; }
.al__obs em { color: var(--uk-warm); font-style: normal; }
</style>
