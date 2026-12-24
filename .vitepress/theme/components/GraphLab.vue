<script setup lang="ts">
/**
 * Потік графа асистента ФОП знімок за знімком (лекція 15).
 * Дані — tools/l15_calc.py → lec15.json: граф із першого блоку лекції, задача «draft»,
 * зупинка на interrupt() і продовження Command(resume="так").
 * Ліворуч граф: вузол, що щойно виконався, і наступний; праворуч — стан у знімку.
 * Автовідтворення і повзунка немає: «Назад», «Далі», «Спочатку».
 */
import { ref, computed } from 'vue'
import data from '../../data/lec15.json'

type Entry = { kind: 'call' | 'obs' | 'final'; text: string }
type Snap = { step: number; ran: string | null; next: string[]; steps: number; log: Entry[]; waiting: boolean; caption: string }
const T = (data as unknown as { thread: { thread: string; task: string; snaps: Snap[] } }).thread
const N = T.snaps.length
const i = ref(0)
const go = (k: number) => { i.value = Math.max(0, Math.min(N - 1, k)) }
const s = computed(() => T.snaps[i.value])

const NODES: Record<string, { x: number; y: number; w: number; label: string; pill?: boolean }> = {
  __start__: { x: 180, y: 22, w: 84, label: 'START', pill: true },
  model: { x: 180, y: 92, w: 104, label: 'model' },
  tools: { x: 72, y: 178, w: 104, label: 'tools' },
  approve: { x: 288, y: 178, w: 104, label: 'approve' },
  __end__: { x: 180, y: 252, w: 84, label: 'END', pill: true },
}
const H = 34
type Edge = { from: string; to: string; d: string; cond: boolean; lx?: number; ly?: number; label?: string }
const EDGES: Edge[] = [
  { from: '__start__', to: 'model', d: 'M180 39 L180 75', cond: false },
  { from: 'model', to: 'tools', d: 'M150 109 Q 96 128 82 161', cond: true, lx: 92, ly: 128, label: 'інструмент' },
  { from: 'tools', to: 'model', d: 'M112 161 Q 140 140 158 109', cond: false },
  { from: 'model', to: 'approve', d: 'M210 109 Q 264 128 278 161', cond: true, lx: 268, ly: 128, label: 'чернетка' },
  { from: 'approve', to: 'tools', d: 'M236 186 L124 186', cond: true, lx: 180, ly: 180, label: '«так»' },
  { from: 'model', to: '__end__', d: 'M180 109 L180 235', cond: true, lx: 186, ly: 214, label: 'відповідь' },
]
const nextNode = computed(() => (s.value.next[0] ?? '__end__'))
const edgeOn = (e: Edge) => s.value.ran === e.from && nextNode.value === e.to
const nodeCls = (k: string) => ({
  'is-ran': s.value.ran === k,
  'is-next': nextNode.value === k && !(k === '__end__' && s.value.ran === null),
  'is-wait': s.value.waiting && k === 'approve',
})
const KIND: Record<string, string> = { call: 'виклик', obs: 'результат', final: 'відповідь' }
const nextLabel = computed(() => (s.value.next.length ? s.value.next.join(', ') : 'кінець'))
function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') { go(i.value + 1); e.preventDefault() }
  if (e.key === 'ArrowLeft') { go(i.value - 1); e.preventDefault() }
}
</script>

<template>
  <div class="lab gl" tabindex="0" @keydown="onKey">
    <div class="lab__head">
      <div>
        <div class="lab__title">Потік {{ T.thread }}: знімок за знімком</div>
        <div class="lab__sub">Задача «{{ T.task }}». Кожен знімок checkpointer пише після вузла. Натискайте «Далі»: синім — вузол, що щойно виконався, контуром — наступний.</div>
      </div>
    </div>

    <div class="gl__body">
      <svg class="gl__graph" viewBox="8 4 344 266" role="img" :aria-label="`Граф: виконався ${s.ran ?? 'нічого'}, далі ${nextLabel}`">
        <defs>
          <marker id="gl-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="var(--vp-c-text-3)" /></marker>
          <marker id="gl-arr-on" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="var(--uk-accent)" /></marker>
        </defs>
        <g v-for="e in EDGES" :key="e.from + e.to" :class="['gl__edge', { 'is-cond': e.cond, 'is-on': edgeOn(e) }]">
          <path :d="e.d" :marker-end="edgeOn(e) ? 'url(#gl-arr-on)' : 'url(#gl-arr)'" />
          <text v-if="e.label" :x="e.lx" :y="e.ly" text-anchor="middle">{{ e.label }}</text>
        </g>
        <g v-for="(n, k) in NODES" :key="k" :class="['gl__node', nodeCls(k as string), { 'is-pill': n.pill }]">
          <rect :x="n.x - n.w / 2" :y="n.y - H / 2" :width="n.w" :height="H" :rx="n.pill ? H / 2 : 8" />
          <text :x="n.x" :y="n.y + 5" text-anchor="middle">{{ n.label }}</text>
        </g>
        <g v-if="s.waiting" class="gl__pause"><text x="288" y="212" text-anchor="middle">⏸ чекає людину</text></g>
      </svg>

      <div class="gl__state">
        <div class="gl__meta">
          <span>знімок <b>{{ s.step }}</b></span>
          <span>steps <b>{{ s.steps }}</b></span>
          <span>next <b>{{ nextLabel }}</b></span>
        </div>
        <div class="gl__log">
          <div class="gl__loghead">log · {{ s.log.length }} {{ s.log.length === 1 ? 'запис' : (s.log.length >= 2 && s.log.length <= 4 ? 'записи' : 'записів') }}</div>
          <div v-if="!s.log.length" class="gl__empty">порожньо</div>
          <div v-for="(e, n) in s.log" :key="n" :class="['gl__entry', `gl--${e.kind}`, { 'is-new': n === s.log.length - 1 && s.ran !== 'approve' && s.log.length > (i > 0 ? T.snaps[i - 1].log.length : 0) }]">
            <em>{{ KIND[e.kind] }}</em><span>{{ e.text }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="gl__bar">
      <button class="lab__btn" :disabled="i === 0" @click="go(i - 1)">← Назад</button>
      <span class="gl__count">{{ i + 1 }} / {{ N }}</span>
      <button class="lab__btn gl__primary" :disabled="i === N - 1" @click="go(i + 1)">Далі →</button>
      <button class="lab__btn" :disabled="i === 0" @click="go(0)">↺ Спочатку</button>
      <span class="gl__dots" aria-hidden="true"><i v-for="k in N" :key="k" :class="{ 'is-on': i === k - 1, 'is-done': i > k - 1 }" @click="go(k - 1)"></i></span>
    </div>

    <div class="gl__cap" aria-live="polite">
      <p><b>Знімок {{ s.step }}.</b> {{ s.caption }}</p>
    </div>
  </div>
</template>

<style scoped>
.gl:focus { outline: none; }
.gl:focus-visible { outline: 2px solid var(--uk-accent); outline-offset: 3px; }
.gl__body { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: 1rem; align-items: start; margin-top: 0.6rem; }
.gl__graph { width: 100%; height: auto; max-width: 420px; justify-self: center; }
.gl__edge path { fill: none; stroke: var(--vp-c-text-3); stroke-width: 1.4; opacity: 0.7; transition: stroke 0.2s, opacity 0.2s; }
.gl__edge.is-cond path { stroke-dasharray: 4 3; }
.gl__edge text { font-size: 11px; fill: var(--vp-c-text-3); paint-order: stroke; stroke: var(--vp-c-bg); stroke-width: 3px; }
.gl__edge.is-on path { stroke: var(--uk-accent); stroke-width: 2.4; opacity: 1; }
.gl__edge.is-on text { fill: var(--uk-accent); font-weight: 600; }
.gl__node rect { fill: var(--uk-fill); stroke: var(--uk-line); stroke-width: 1.4; transition: fill 0.2s, stroke 0.2s; }
.gl__node text { font-family: var(--vp-font-family-mono); font-size: 13.5px; fill: var(--vp-c-text-1); }
.gl__node.is-pill text { font-size: 11.5px; fill: var(--vp-c-text-2); }
.gl__node.is-ran rect { fill: var(--uk-accent); stroke: var(--uk-accent); }
.gl__node.is-ran text { fill: #fff; font-weight: 600; }
.gl__node.is-next rect { stroke: var(--uk-accent); stroke-width: 2.2; stroke-dasharray: 5 3; }
.gl__node.is-wait rect { fill: color-mix(in srgb, var(--uk-warm) 22%, var(--vp-c-bg)); stroke: var(--uk-warm); stroke-dasharray: none; }
.gl__pause text { font-size: 12px; font-weight: 600; fill: var(--uk-warm); }
.gl__state { font-size: 0.8rem; min-width: 0; }
.gl__meta { display: flex; flex-wrap: wrap; gap: 0.35rem 0.9rem; margin-bottom: 0.5rem; color: var(--vp-c-text-2); }
.gl__meta b { font-family: var(--vp-font-family-mono); color: var(--vp-c-text-1); }
.gl__log { border: 1px solid var(--uk-line); border-radius: 9px; padding: 0.45rem 0.55rem; }
.gl__loghead { font-size: 0.7rem; color: var(--vp-c-text-3); margin-bottom: 0.3rem; font-family: var(--vp-font-family-mono); }
.gl__empty { color: var(--vp-c-text-3); font-style: italic; }
.gl__entry { display: grid; grid-template-columns: 4.6rem minmax(0, 1fr); gap: 0.4rem; padding: 0.18rem 0.3rem; border-radius: 5px; line-height: 1.35; }
.gl__entry em { font-style: normal; font-size: 0.68rem; color: var(--vp-c-text-3); padding-top: 0.08rem; }
.gl__entry span { font-family: var(--vp-font-family-mono); font-size: 0.72rem; overflow-wrap: anywhere; }
.gl__entry.gl--final span { font-family: var(--vp-font-family-base); font-size: 0.78rem; }
.gl__entry.is-new { background: var(--uk-accent-soft); }
.gl__bar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; margin: 0.8rem 0 0.6rem; }
.gl__primary { background: var(--uk-accent); border-color: var(--uk-accent); color: #fff; }
.gl__primary:hover { color: #fff; opacity: 0.9; }
.gl__count { font-size: 0.8rem; color: var(--vp-c-text-2); min-width: 2.6rem; text-align: center; font-variant-numeric: tabular-nums; }
.gl__dots { display: flex; gap: 5px; align-items: center; margin-left: 0.3rem; }
.gl__dots i { width: 8px; height: 8px; border-radius: 99px; background: var(--uk-line); cursor: pointer; transition: width 0.2s, background 0.2s; }
.gl__dots i.is-done { background: color-mix(in srgb, var(--uk-accent) 45%, var(--uk-line)); }
.gl__dots i.is-on { width: 22px; background: var(--uk-accent); }
.gl__cap { position: relative; min-height: 3.4em; font-size: 0.88rem; line-height: 1.55; border: 1px solid var(--uk-line); border-radius: 10px; padding: 0.6rem 0.8rem 0.6rem 1rem; }
.gl__cap::before { content: ''; position: absolute; left: 0; top: 0.6rem; bottom: 0.6rem; width: 3px; border-radius: 3px; background: var(--uk-accent); }
.gl__cap p { margin: 0; }
.gl__cap p b { color: var(--uk-accent); }

@media (max-width: 720px) {
  .gl__body { grid-template-columns: 1fr; }
}
</style>
