<script setup lang="ts">
/**
 * Чотири інструменти асистента ФОП: що з оголошення читає модель (поля 1–3, токени — o200k_base
 * з tools/l12_calc.py → lec12.json) і що лишається в реєстрі коду (модель його не бачить).
 * Перемикач діалекту показує те саме ядро в трьох форматах.
 */
import { ref, computed } from 'vue'
import data from '../../data/lec12.json'

type Decl = { name: string; description: string; input_schema: Record<string, unknown> }
const decls = data.decl as Decl[]
const reg = data.registry as Record<string, { effect: string; rights: string; reversible: boolean; human: boolean }>
const toks = data.decl_tok as Record<string, number>
const total = Object.values(toks).reduce((a, b) => a + b, 0)

const pick = ref('get_income')
const dialect = ref<'anthropic' | 'openai' | 'mcp'>('anthropic')
const showDesc = ref(true)

const d = computed(() => decls.find((x) => x.name === pick.value)!)
const r = computed(() => reg[pick.value])

const json = computed(() => {
  const desc = showDesc.value ? d.value.description : undefined
  const schema = d.value.input_schema
  let o: Record<string, unknown>
  if (dialect.value === 'anthropic') o = { name: d.value.name, description: desc, input_schema: schema, strict: true }
  else if (dialect.value === 'openai') o = { type: 'function', name: d.value.name, description: desc, parameters: schema, strict: true }
  else o = { name: d.value.name, description: desc, inputSchema: schema }
  return JSON.stringify(o, null, 2)
})
</script>

<template>
  <div class="lab">
    <div class="lab__head">
      <div>
        <div class="lab__title">Оголошення інструмента: що бачить модель і що лишається в коді</div>
        <div class="lab__sub">
          Ліворуч — рівно те, що піде в запит до моделі. Праворуч — поля реєстру, які модель не бачить і які перевіряє код до виконання.
        </div>
      </div>
    </div>

    <div class="lab__pills">
      <button v-for="x in decls" :key="x.name" class="lab__pill" :class="{ 'is-on': pick === x.name }" @click="pick = x.name">{{ x.name }}</button>
    </div>
    <div class="lab__pills">
      <button class="lab__pill" :class="{ 'is-on': dialect === 'anthropic' }" @click="dialect = 'anthropic'">Anthropic · input_schema</button>
      <button class="lab__pill" :class="{ 'is-on': dialect === 'openai' }" @click="dialect = 'openai'">OpenAI · parameters</button>
      <button class="lab__pill" :class="{ 'is-on': dialect === 'mcp' }" @click="dialect = 'mcp'">MCP · inputSchema</button>
      <button class="lab__pill" :class="{ 'is-on': !showDesc }" @click="showDesc = !showDesc">{{ showDesc ? 'прибрати опис' : 'повернути опис' }}</button>
    </div>

    <div class="ts__grid">
      <div>
        <div class="ts__cap">Поля 1–3 · читає модель</div>
        <pre class="ts__code"><code>{{ json }}</code></pre>
      </div>
      <div>
        <div class="ts__cap">Реєстр коду · модель не бачить</div>
        <dl class="ts__reg">
          <dt>Побічні ефекти</dt><dd>{{ r.effect }}</dd>
          <dt>Права</dt><dd>{{ r.rights }}</dd>
          <dt>Зворотна дія</dt><dd :class="r.reversible ? 'is-ok' : 'is-warn'">{{ r.reversible ? 'так' : 'ні' }}</dd>
          <dt>Підтвердження людини</dt><dd :class="r.human ? 'is-warn' : 'is-ok'">{{ r.human ? 'так, код чекає «так»' : 'ні' }}</dd>
        </dl>
      </div>
    </div>

    <div v-if="!showDesc" class="ts__warn">
      Без опису модель знає лише ім'я і схему аргументів з описами полів. Між <code>get_income</code> і <code>search_docs</code> вона обиратиме навмання: обидва приймають рік.
    </div>

    <div class="lab__stats">
      <div class="lab__stat"><b>{{ toks[pick] }}</b><span>токенів займає це оголошення</span></div>
      <div class="lab__stat"><b>{{ total }}</b><span>токенів усі чотири — на кожен виклик моделі</span></div>
    </div>
    <p class="lab__note">Ядро однакове в усіх трьох діалектах: ім'я, опис і JSON Schema. Різниться лише назва поля зі схемою. Токени пораховано для оголошення з описом у форматі Anthropic, без поля <code>strict</code>; перемикачі на це число не впливають.</p>
  </div>
</template>

<style scoped>
.ts__grid { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 0.9fr); gap: 1rem; margin-top: 0.6rem; }
.ts__cap { font-size: 0.78rem; color: var(--vp-c-text-3); margin-bottom: 0.35rem; }
.ts__code {
  margin: 0; padding: 0.7rem 0.8rem; background: var(--uk-fill); border: 1px solid var(--uk-line); border-radius: 8px;
  font-family: var(--vp-font-family-mono); font-size: 0.72rem; line-height: 1.55; max-height: 20rem; overflow: auto;
  white-space: pre-wrap; overflow-wrap: anywhere; color: var(--vp-c-text-1);
}
.ts__reg { margin: 0; display: grid; grid-template-columns: auto 1fr; gap: 0.35rem 0.7rem; font-size: 0.82rem; }
.ts__reg dt { color: var(--vp-c-text-2); }
.ts__reg dd { margin: 0; font-weight: 600; }
.ts__reg .is-ok { color: var(--uk-green); }
.ts__reg .is-warn { color: var(--uk-warm); }
.ts__warn { margin-top: 0.7rem; font-size: 0.83rem; padding: 0.5rem 0.75rem; border-radius: 7px; background: var(--uk-warm-soft); color: var(--uk-warm); }
@media (max-width: 760px) { .ts__grid { grid-template-columns: 1fr; } }
</style>
