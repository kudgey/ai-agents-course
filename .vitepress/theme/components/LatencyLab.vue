<script setup lang="ts">
/**
 * Час одного запиту асистента ФОП на RTX 4090 без черги: пауза до першого токена (префіл)
 * і рівномірний декод. Крок декоду — та сама нижня межа, що в лекції 09:
 * (ваги + кеш усіх B запитів) / пропускна здатність. Числа заліза й запиту — lec10.json.
 */
import { ref, computed } from 'vue'
import data from '../../data/lec10.json'

const B = ref(1)
const out = ref(data.out)
const ctx = data.input + data.out // середня довжина кешу запиту поки пишеться відповідь (як у лекції 09)

const tpot = computed(() => ((data.weights_gb * 1e9 + B.value * data.kv * ctx) / (data.bw * 1e9)) * 1000) // мс
const ttft = data.prefill // с
const dec = computed(() => (out.value * tpot.value) / 1000)
const e2e = computed(() => ttft + dec.value)
const share = computed(() => (100 * ttft) / e2e.value)
const f2 = (v: number) => v.toFixed(2).replace('.', ',')
</script>

<template>
  <div class="lab">
    <div class="lab__head">
      <div>
        <div class="lab__title">Один запит асистента на RTX 4090, без черги</div>
        <div class="lab__sub">
          Пауза до першого токена — префіл {{ data.input.toLocaleString('uk-UA') }} токенів запиту. Далі текст іде рівним темпом; темп залежить від того, скільки ще користувачів картка обслуговує в ту саму мить.
        </div>
      </div>
    </div>

    <label class="lab__ctl">
      <span>Користувачів у батчі одночасно <b>{{ B }}</b></span>
      <input v-model.number="B" type="range" min="1" :max="data.slots" step="1" />
    </label>
    <label class="lab__ctl">
      <span>Довжина відповіді <b>{{ out }} токенів</b></span>
      <input v-model.number="out" type="range" min="64" max="512" step="32" />
    </label>

    <div class="lt__track">
      <span class="lt__ttft" :style="{ width: share + '%' }"><template v-if="share > 9">TTFT</template></span>
      <span class="lt__dec" :style="{ width: 100 - share + '%' }">декод: {{ out }} × {{ tpot.toFixed(2).replace('.', ',') }} мс</span>
    </div>

    <div class="lab__stats">
      <div class="lab__stat is-green"><b>{{ f2(ttft) }} с</b><span>до першого токена (межа SLO — 1 с)</span></div>
      <div class="lab__stat" :class="tpot > 50 ? 'is-warm' : 'is-green'"><b>{{ tpot.toFixed(1).replace('.', ',') }} мс</b><span>на токен (межа SLO — 50 мс)</span></div>
      <div class="lab__stat"><b>{{ Math.round(1000 / tpot) }}</b><span>токенів за секунду кожному</span></div>
      <div class="lab__stat"><b>{{ f2(e2e) }} с</b><span>уся відповідь</span></div>
    </div>
    <p class="lab__note">
      Навіть {{ data.slots }} користувачів разом отримують текст швидше, ніж за 50 мс на токен. Без черги обидві межі SLO виконуються з запасом; що з ними робить черга — розділ 2.
    </p>
  </div>
</template>

<style scoped>
.lt__track { display: flex; height: 1.9rem; border-radius: 8px; overflow: hidden; margin: 0.8rem 0 0.3rem; font-size: 0.74rem; background: var(--uk-fill); }
.lt__track span { display: flex; align-items: center; padding: 0 0.5rem; white-space: nowrap; overflow: hidden; box-sizing: border-box; color: var(--vp-c-bg); transition: width 0.15s; }
.lt__ttft { background: var(--uk-green); }
.lt__dec { background: var(--uk-accent); }
</style>
