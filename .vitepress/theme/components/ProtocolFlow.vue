<script setup lang="ts">
/**
 * Покрокова схема взаємодії: учасники — постійні колонки, кожен крок підсвічує свої стрілки,
 * під схемою — текст кроку і те, що передається. Схеми:
 *   mcp, a2a — лекція 13 (tools/l13_wire.py → lec13.json: MCP записано зі stdio сервера лекції);
 *   durable  — лекція 14 (tools/l14_calc.py → lec14.json: процес, журнал подій, падіння);
 *   hitl     — лекція 15 (tools/l15_calc.py → lec15.json: interrupt(), база, продовження);
 *   multi    — лекція 16 (tools/l16_calc.py → lec16.json: оркестратор і два субагенти);
 *   inject   — лекція 18 (tools/l18_calc.py → lec18.json: непряма ін'єкція через корпус пошуку).
 * Крок 0 — уся схема одразу. Автовідтворення і повзунка немає: лише «Назад», «Далі», «Спочатку».
 */
import { ref, computed } from 'vue'
import lec13 from '../../data/lec13.json'
import lec14 from '../../data/lec14.json'
import lec15 from '../../data/lec15.json'
import lec16 from '../../data/lec16.json'
import lec18 from '../../data/lec18.json'

type Arrow = { from: number; to: number; label: string; kind: 'proto' | 'api' | 'local' | 'opaque'; back: boolean }
type Payload = { label: string; src: string; json: string }
type Step = { text: string; arrows: Arrow[]; payload: Payload[] }
type Lane = { name: string; sub: string; opaque?: boolean }
type Flow = { lanes: Lane[]; steps: Step[]; title?: string; sub?: string; legend?: string[][] }

const props = defineProps<{ flow: string }>()
const FLOWS: Record<string, Flow> = {
  ...(lec13 as unknown as Record<string, Flow>),
  durable: (lec14 as unknown as { durable: Flow }).durable,
  hitl: (lec15 as unknown as { hitl: Flow }).hitl,
  multi: (lec16 as unknown as { multi: Flow }).multi,
  inject: (lec18 as unknown as { inject: Flow }).inject,
}
const F = FLOWS[props.flow]
const N = F.steps.length

const TITLE = F.title ?? ({
  mcp: 'MCP від питання до відповіді: хост, модель і сервер fop-books',
  a2a: 'A2A від прохання до результату: асистент фірми і агент банку',
} as Record<string, string>)[props.flow]
const SUB = F.sub ?? 'Кожна стрілка — одне повідомлення. Натискайте «Далі»: під схемою з\'явиться, що саме йде по дроту на цьому кроці.'
const LEGEND = F.legend ?? ({
  mcp: [['proto', 'повідомлення MCP'], ['api', 'API моделі'], ['local', 'поза протоколом']],
  a2a: [['proto', 'повідомлення A2A'], ['local', 'поза протоколом'], ['opaque', 'невидиме для асистента']],
} as Record<string, string[][]>)[props.flow]

const i = ref(0)
const go = (k: number) => { i.value = Math.max(0, Math.min(N, k)) }

// --- геометрія схеми ---
const W = 760, M = 78, HEAD = 58, ROW = 29, GAP = 8
const nl = F.lanes.length
const lx = (k: number) => M + ((W - 2 * M) * k) / (nl - 1)
const boxW = Math.min(140, (W - 2 * M) / (nl - 1) - 8)

type Row = { step: number; a: Arrow; y: number; first: boolean }
const rows: Row[] = []
let y = HEAD + 22
F.steps.forEach((s, si) => {
  s.arrows.forEach((a, ai) => {
    rows.push({ step: si + 1, a, y, first: ai === 0 })
    y += a.from === a.to ? ROW + 8 : ROW
  })
  y += GAP
})
const H = y + 6
// смуга кроку: від першої до останньої стрілки кроку
const bands = F.steps.map((_, si) => {
  const rs = rows.filter((r) => r.step === si + 1)
  const last = rs[rs.length - 1]
  const bottom = last.y + (last.a.from === last.a.to ? 17 : 9)
  return { step: si + 1, y: rs[0].y - 16, h: bottom - rs[0].y + 16 }
})

function cls(r: Row) {
  if (i.value === 0) return 'is-all'
  if (r.step === i.value) return 'is-on'
  return r.step < i.value ? 'is-past' : 'is-next'
}
function path(r: Row) {
  const x1 = lx(r.a.from), x2 = lx(r.a.to)
  // петля на крайній правій колонці малюється вліво, інакше підпис виходить за межі схеми
  if (r.a.from === r.a.to) return r.a.from === nl - 1 ? `M${x1},${r.y - 6} h-34 v16 h30` : `M${x1},${r.y - 6} h34 v16 h-30`
  const d = x2 > x1 ? -7 : 7
  return `M${x1},${r.y} L${x2 + d},${r.y}`
}
function labelX(r: Row) {
  if (r.a.from === r.a.to) return r.a.from === nl - 1 ? lx(r.a.from) - 40 : lx(r.a.from) + 40
  return (lx(r.a.from) + lx(r.a.to)) / 2
}

const cur = computed(() => (i.value ? F.steps[i.value - 1] : null))
const who = (a: Arrow) =>
  a.from === a.to ? F.lanes[a.from].name : `${F.lanes[a.from].name} → ${F.lanes[a.to].name}`
const summary = (s: Step) => {
  const a = s.arrows[0]
  const pair = s.arrows.some((b) => b.from === a.to && b.to === a.from && a.from !== a.to)
  const w = pair ? `${F.lanes[a.from].name} ⇄ ${F.lanes[a.to].name}` : who(a)
  return `${w}${a.label ? ' · ' + a.label : ''}`
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') { go(i.value + 1); e.preventDefault() }
  if (e.key === 'ArrowLeft') { go(i.value - 1); e.preventDefault() }
}
</script>

<template>
  <div class="lab pf" tabindex="0" @keydown="onKey">
    <div class="lab__head">
      <div>
        <div class="lab__title">{{ TITLE }}</div>
        <div class="lab__sub">{{ SUB }}</div>
      </div>
    </div>

    <!-- схема послідовності (широкий екран) -->
    <div class="pf__wrap">
      <svg class="pf__svg" :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="TITLE">
        <defs>
          <pattern :id="`pf-hatch-${flow}`" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" class="pf__hatch" />
          </pattern>
          <marker v-for="k in ['proto', 'api', 'local', 'opaque']" :id="`pf-${flow}-${k}`" :key="k"
            viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" :class="`pf__head pf--${k}`" />
          </marker>
        </defs>

        <g v-for="(l, k) in F.lanes" :key="l.name">
          <rect v-if="l.opaque" :x="lx(k) - boxW / 2" :y="HEAD" :width="boxW" :height="H - HEAD - 4"
            :fill="`url(#pf-hatch-${flow})`" class="pf__opaque" rx="6" />
          <line :x1="lx(k)" :x2="lx(k)" :y1="HEAD" :y2="H - 4" class="pf__life" />
          <rect :x="lx(k) - boxW / 2" y="4" :width="boxW" :height="HEAD - 12" rx="8" class="pf__box" />
          <text :x="lx(k)" y="25" class="pf__name">{{ l.name }}</text>
          <text :x="lx(k)" y="41" class="pf__lsub">{{ l.sub }}</text>
        </g>

        <rect v-for="b in bands" :key="`b${b.step}`" x="0" :y="b.y" :width="W" :height="b.h" rx="6"
          :class="['pf__band', { 'is-on': i === b.step }]" @click="go(b.step)" />

        <g v-for="(r, n) in rows" :key="n" :class="['pf__row', cls(r)]" @click="go(r.step)">
          <rect x="0" :y="r.y - 15" :width="W" height="24" class="pf__hit" />
          <g v-if="r.first">
            <circle cx="16" :cy="r.y - 1" r="10" class="pf__num" />
            <text x="16" :y="r.y + 3" class="pf__numt">{{ r.step }}</text>
          </g>
          <path :d="path(r)" :class="['pf__line', `pf--${r.a.kind}`, { 'is-back': r.a.back }]"
            :marker-end="`url(#pf-${flow}-${r.a.kind})`" fill="none" />
          <text v-if="r.a.label" :x="labelX(r)" :y="r.y - 5"
            :class="['pf__lab', { 'is-left': r.a.from === r.a.to && r.a.from !== nl - 1, 'is-right': r.a.from === r.a.to && r.a.from === nl - 1 }]">{{ r.a.label }}</text>
        </g>
      </svg>
    </div>

    <!-- той самий потік списком (вузький екран) -->
    <ol class="pf__list">
      <li v-for="(s, k) in F.steps" :key="k" :class="{ 'is-on': i === k + 1, 'is-past': i > k + 1 }" @click="go(k + 1)">
        <b>{{ k + 1 }}</b><span>{{ summary(s) }}</span>
      </li>
    </ol>

    <div class="pf__legend">
      <span v-for="[k, t] in LEGEND" :key="k"><i :class="`pf--${k}`"></i>{{ t }}</span>
      <span><i class="pf--dash"></i>відповідь</span>
    </div>

    <div class="pf__bar">
      <button class="lab__btn" :disabled="i === 0" @click="go(i - 1)">← Назад</button>
      <span class="pf__count">{{ i }} / {{ N }}</span>
      <button class="lab__btn pf__primary" :disabled="i === N" @click="go(i + 1)">Далі →</button>
      <button class="lab__btn" :disabled="i === 0" @click="go(0)">↺ Спочатку</button>
      <span class="pf__dots" aria-hidden="true">
        <i v-for="k in N" :key="k" :class="{ 'is-on': i === k, 'is-done': i > k }" @click="go(k)"></i>
      </span>
    </div>

    <div class="pf__cap" aria-live="polite">
      <template v-if="cur">
        <p><b>Крок {{ i }}.</b> {{ cur.text }}</p>
        <div v-for="(p, k) in cur.payload" :key="k" class="pf__pay">
          <div class="pf__plab">{{ p.label }}<em v-if="p.src">{{ p.src }}</em></div>
          <pre><code>{{ p.json }}</code></pre>
        </div>
      </template>
      <p v-else>Уся взаємодія на одній схемі. Натисніть «Далі», щоб пройти її крок за кроком, або клацніть стрілку чи номер кроку.</p>
    </div>
  </div>
</template>

<style scoped>
.pf:focus { outline: none; }
.pf:focus-visible { outline: 2px solid var(--uk-accent); outline-offset: 3px; }
.pf__wrap { margin-top: 0.6rem; }
.pf__svg { display: block; width: 100%; height: auto; font-family: var(--vp-font-family-base); }
.pf__box { fill: var(--uk-fill); stroke: var(--uk-line); }
.pf__name { text-anchor: middle; font-size: 13px; font-weight: 600; fill: var(--vp-c-text-1); }
.pf__lsub { text-anchor: middle; font-size: 10.5px; fill: var(--vp-c-text-3); }
.pf__life { stroke: var(--uk-line); stroke-dasharray: 3 4; }
.pf__opaque { stroke: var(--uk-line); }
.pf__hatch { stroke: var(--uk-line); stroke-width: 3; }
.pf__row { cursor: pointer; transition: opacity 0.2s; }
.pf__hit { fill: transparent; }
.pf__row.is-next { opacity: 0.13; }
.pf__band { fill: transparent; cursor: pointer; }
.pf__band.is-on { fill: var(--uk-accent-soft); }
.pf__row.is-past { opacity: 0.35; }
.pf__line { stroke-width: 1.6; }
.pf__row.is-on .pf__line { stroke-width: 2.4; }
.pf__line.is-back { stroke-dasharray: 6 4; }
.pf__lab { text-anchor: middle; font-size: 11.5px; fill: var(--vp-c-text-1); }
.pf__lab.is-left { text-anchor: start; }
.pf__lab.is-right { text-anchor: end; }
.pf__row.is-on .pf__lab { font-weight: 600; }
.pf__num { fill: var(--uk-fill); stroke: var(--uk-line); }
.pf__row.is-on .pf__num { fill: var(--uk-accent); stroke: var(--uk-accent); }
.pf__numt { text-anchor: middle; font-size: 11px; font-weight: 600; fill: var(--vp-c-text-2); }
.pf__row.is-on .pf__numt { fill: #fff; }
.pf__line.pf--proto { stroke: var(--uk-accent); }
.pf__line.pf--api { stroke: var(--uk-warm); }
.pf__line.pf--local { stroke: var(--vp-c-text-3); }
.pf__line.pf--opaque { stroke: var(--vp-c-text-3); stroke-dasharray: 2 3; }
.pf__head.pf--proto { fill: var(--uk-accent); }
.pf__head.pf--api { fill: var(--uk-warm); }
.pf__head.pf--local, .pf__head.pf--opaque { fill: var(--vp-c-text-3); }

.pf__list { display: none; list-style: none; padding: 0; margin: 0.6rem 0 0; font-size: 0.8rem; }
.pf__list li { display: flex; gap: 0.5rem; padding: 0.3rem 0.45rem; border-radius: 6px; cursor: pointer; opacity: 0.65; }
.pf__list li b { min-width: 1.3rem; text-align: center; border-radius: 99px; background: var(--uk-fill); border: 1px solid var(--uk-line); font-size: 0.72rem; line-height: 1.3rem; height: 1.3rem; }
.pf__list li.is-past { opacity: 0.45; }
.pf__list li.is-on { opacity: 1; background: var(--uk-accent-soft); font-weight: 600; }
.pf__list li.is-on b { background: var(--uk-accent); border-color: var(--uk-accent); color: #fff; }

.pf__legend { display: flex; flex-wrap: wrap; gap: 0.35rem 1rem; font-size: 0.74rem; color: var(--vp-c-text-2); margin: 0.4rem 0 0; }
.pf__legend i { display: inline-block; width: 22px; height: 0; border-top: 2px solid; vertical-align: middle; margin-right: 0.35rem; }
.pf__legend .pf--proto { border-color: var(--uk-accent); }
.pf__legend .pf--api { border-color: var(--uk-warm); }
.pf__legend .pf--local { border-color: var(--vp-c-text-3); }
.pf__legend .pf--opaque { border-top-style: dotted; border-color: var(--vp-c-text-3); }
.pf__legend .pf--dash { border-top-style: dashed; border-color: var(--vp-c-text-2); }

.pf__bar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; margin: 0.8rem 0 0.6rem; }
.pf__primary { background: var(--uk-accent); border-color: var(--uk-accent); color: #fff; }
.pf__primary:hover { color: #fff; opacity: 0.9; }
.pf__count { font-size: 0.8rem; color: var(--vp-c-text-2); min-width: 2.6rem; text-align: center; font-variant-numeric: tabular-nums; }
.pf__dots { display: flex; gap: 5px; align-items: center; margin-left: 0.3rem; }
.pf__dots i { width: 8px; height: 8px; border-radius: 99px; background: var(--uk-line); cursor: pointer; transition: width 0.2s, background 0.2s; }
.pf__dots i.is-done { background: color-mix(in srgb, var(--uk-accent) 45%, var(--uk-line)); }
.pf__dots i.is-on { width: 22px; background: var(--uk-accent); }

.pf__cap { position: relative; min-height: 3.4em; font-size: 0.88rem; line-height: 1.55; border: 1px solid var(--uk-line); border-radius: 10px; padding: 0.6rem 0.8rem 0.6rem 1rem; }
.pf__cap::before { content: ''; position: absolute; left: 0; top: 0.6rem; bottom: 0.6rem; width: 3px; border-radius: 3px; background: var(--uk-accent); }
.pf__cap p { margin: 0; }
.pf__cap p b { color: var(--uk-accent); }
.pf__pay { margin-top: 0.6rem; }
.pf__plab { font-size: 0.76rem; font-weight: 600; color: var(--vp-c-text-2); margin-bottom: 0.25rem; }
.pf__plab em { font-style: normal; font-weight: 400; color: var(--vp-c-text-3); margin-left: 0.5rem; }
.pf__pay pre {
  margin: 0; padding: 0.55rem 0.7rem; background: var(--uk-fill); border: 1px solid var(--uk-line); border-radius: 7px;
  font-family: var(--vp-font-family-mono); font-size: 0.72rem; line-height: 1.5; max-height: 17rem; overflow: auto;
  white-space: pre-wrap; overflow-wrap: anywhere; color: var(--vp-c-text-1);
}

@media (max-width: 640px) {
  .pf__wrap { display: none; }
  .pf__list { display: block; }
  .pf__legend { display: none; }
}
</style>
