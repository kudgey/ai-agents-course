<script setup lang="ts">
/**
 * Траса прогону «ліміт» спан за спаном (лекція 17).
 * Дані — tools/l17_calc.py → lec17.json: спани з InMemorySpanExporter блоку 5 лекції,
 * з атрибутами за семантичними конвенціями OpenTelemetry GenAI.
 * Ліворуч дерево спанів (з'являються по одному), праворуч — атрибути поточного спану.
 * Автовідтворення і повзунка немає: «Назад», «Далі», «Спочатку».
 */
import { ref, computed } from 'vue'
import data from '../../data/lec17.json'

type Row = { name: string; child: boolean; op: string; attrs: [string, string][]; caption: string }
const T = (data as unknown as { trace: { task: string; rows: Row[] } }).trace
const N = T.rows.length
const i = ref(0)
const go = (k: number) => { i.value = Math.max(0, Math.min(N - 1, k)) }
const cur = computed(() => T.rows[i.value])
const REQ: Record<string, string[]> = {
  invoke_agent: ['gen_ai.operation.name'],
  chat: ['gen_ai.operation.name', 'gen_ai.provider.name'],
  execute_tool: ['gen_ai.operation.name', 'gen_ai.tool.name'],
}
const isReq = (k: string) => (REQ[cur.value.op] ?? []).includes(k)
function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') { go(i.value + 1); e.preventDefault() }
  if (e.key === 'ArrowLeft') { go(i.value - 1); e.preventDefault() }
}
</script>

<template>
  <div class="lab tl" tabindex="0" @keydown="onKey">
    <div class="lab__head">
      <div>
        <div class="lab__title">Траса: «{{ T.task }}»</div>
        <div class="lab__sub">Спани з'являються в тому порядку, в якому почались. Праворуч — атрибути спану за конвенціями GenAI; жирним — обов'язкові.</div>
      </div>
    </div>

    <div class="tl__body">
      <ol class="tl__tree">
        <li v-for="(r, n) in T.rows.slice(0, i + 1)" :key="n" :class="['tl__span', `tl--${r.op}`, { 'is-child': r.child, 'is-cur': n === i }]" @click="go(n)">
          <span class="tl__bar"></span><span class="tl__nm">{{ r.name }}</span>
        </li>
      </ol>
      <div class="tl__attrs">
        <div class="tl__attrhead">{{ cur.name }}</div>
        <div v-for="[k, v] in cur.attrs" :key="k" :class="['tl__attr', { 'is-req': isReq(k) }]">
          <span class="tl__k">{{ k }}</span><span class="tl__v">{{ v }}</span>
        </div>
      </div>
    </div>

    <div class="tl__ctrl">
      <button class="lab__btn" :disabled="i === 0" @click="go(i - 1)">← Назад</button>
      <span class="tl__count">{{ i + 1 }} / {{ N }}</span>
      <button class="lab__btn tl__primary" :disabled="i === N - 1" @click="go(i + 1)">Далі →</button>
      <button class="lab__btn" :disabled="i === 0" @click="go(0)">↺ Спочатку</button>
      <span class="tl__dots" aria-hidden="true"><i v-for="k in N" :key="k" :class="{ 'is-on': i === k - 1, 'is-done': i > k - 1 }" @click="go(k - 1)"></i></span>
    </div>

    <div class="tl__cap" aria-live="polite"><p><b>Спан {{ i + 1 }}.</b> {{ cur.caption }}</p></div>
  </div>
</template>

<style scoped>
.tl:focus { outline: none; }
.tl:focus-visible { outline: 2px solid var(--uk-accent); outline-offset: 3px; }
.tl__body { display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.35fr); gap: 1rem; margin-top: 0.7rem; align-items: start; }
.tl__tree { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 3px; }
.tl__span { display: flex; align-items: center; gap: 0.45rem; padding: 0.22rem 0.45rem; border-radius: 6px; cursor: pointer; margin: 0; }
.tl__span.is-child { margin-left: 1.3rem; }
.tl__span.is-cur { background: var(--uk-accent-soft); }
.tl__nm { font-family: var(--vp-font-family-mono); font-size: 0.74rem; overflow-wrap: anywhere; }
.tl__bar { flex: none; width: 0.7rem; height: 0.7rem; border-radius: 3px; background: var(--uk-line); }
.tl--invoke_agent .tl__bar { background: var(--uk-accent); }
.tl--chat .tl__bar { background: var(--uk-warm); }
.tl--execute_tool .tl__bar { background: var(--uk-green); }
.tl__attrs { border: 1px solid var(--uk-line); border-radius: 9px; padding: 0.45rem 0.6rem; font-size: 0.74rem; min-width: 0; }
.tl__attrhead { font-family: var(--vp-font-family-mono); font-size: 0.72rem; color: var(--vp-c-text-3); margin-bottom: 0.35rem; }
.tl__attr { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 0.5rem; padding: 0.14rem 0; border-top: 1px dashed var(--uk-line); }
.tl__attr span { font-family: var(--vp-font-family-mono); font-size: 0.7rem; overflow-wrap: anywhere; }
.tl__k { color: var(--vp-c-text-2); }
.tl__attr.is-req .tl__k { color: var(--vp-c-text-1); font-weight: 700; }
.tl__ctrl { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; margin: 0.8rem 0 0.6rem; }
.tl__primary { background: var(--uk-accent); border-color: var(--uk-accent); color: #fff; }
.tl__primary:hover { color: #fff; opacity: 0.9; }
.tl__count { font-size: 0.8rem; color: var(--vp-c-text-2); min-width: 2.6rem; text-align: center; font-variant-numeric: tabular-nums; }
.tl__dots { display: flex; gap: 5px; align-items: center; margin-left: 0.3rem; }
.tl__dots i { width: 8px; height: 8px; border-radius: 99px; background: var(--uk-line); cursor: pointer; transition: width 0.2s, background 0.2s; }
.tl__dots i.is-done { background: color-mix(in srgb, var(--uk-accent) 45%, var(--uk-line)); }
.tl__dots i.is-on { width: 22px; background: var(--uk-accent); }
.tl__cap { position: relative; min-height: 3.4em; font-size: 0.88rem; line-height: 1.55; border: 1px solid var(--uk-line); border-radius: 10px; padding: 0.6rem 0.8rem 0.6rem 1rem; }
.tl__cap::before { content: ''; position: absolute; left: 0; top: 0.6rem; bottom: 0.6rem; width: 3px; border-radius: 3px; background: var(--uk-accent); }
.tl__cap p { margin: 0; }
.tl__cap p b { color: var(--uk-accent); }

@media (max-width: 720px) {
  .tl__body { grid-template-columns: 1fr; }
}
</style>
