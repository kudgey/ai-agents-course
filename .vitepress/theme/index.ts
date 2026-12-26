import DefaultTheme from 'vitepress/theme'
import { useData, useRoute, type Theme } from 'vitepress'
import { defineComponent, h, nextTick, onMounted, watch } from 'vue'
import './style.css'
import './look.css'
import './design.css'
import './common.css'      // спільний вигляд чотирьох курсів
import './labs.css'        // сторінки лабораторних, теж спільні

import Figure from './components/Figure.vue'
import Related from './components/Related.vue'
import PresButton from './components/PresButton.vue'
import LabHead from './components/LabHead.vue'
import LabLinks from './components/LabLinks.vue'
import LabNav from './components/LabNav.vue'
import LabRel from './components/LabRel.vue'
import LabSteps from './components/LabSteps.vue'
import PanelToggle from './components/PanelToggle.vue'
import Deck from './deck/Deck.vue'
import Slide from './deck/Slide.vue'
import.meta.glob('./deck/w-*.css', { eager: true })          // розкладка віджетів окремих лекцій на екрані презентації
import TokenizerLab from './components/TokenizerLab.vue'
import SamplingLab from './components/SamplingLab.vue'
import CosineLab from './components/CosineLab.vue'
import AttentionLab from './components/AttentionLab.vue'
import KVCacheLab from './components/KVCacheLab.vue'
import ContextCostLab from './components/ContextCostLab.vue'
import ScalingLab from './components/ScalingLab.vue'
import SystemMap from './components/SystemMap.vue'
import LatencyLab from './components/LatencyLab.vue'
import LoadLab from './components/LoadLab.vue'
import CILab from './components/CILab.vue'
import PassKLab from './components/PassKLab.vue'
import TraceLab from './components/TraceLab.vue'
import PromptAnatomy from './components/PromptAnatomy.vue'
import ChunkingLab from './components/ChunkingLab.vue'
import FopParseLab from './components/FopParseLab.vue'
import FopChunkLab from './components/FopChunkLab.vue'
import FopSearchLab from './components/FopSearchLab.vue'
import FopPromptView from './components/FopPromptView.vue'
import FopEvalLab from './components/FopEvalLab.vue'
import FopRewriteLab from './components/FopRewriteLab.vue'
import FopRewritePrompt from './components/FopRewritePrompt.vue'
import GpuBudgetLab from './components/GpuBudgetLab.vue'
import QuantLab from './components/QuantLab.vue'
import BatchLab from './components/BatchLab.vue'
import FopFaithLab from './components/FopFaithLab.vue'
import AgentLoopLab from './components/AgentLoopLab.vue'
import ToolSpecLab from './components/ToolSpecLab.vue'
import MxNLab from './components/MxNLab.vue'
import ReActLab from './components/ReActLab.vue'
import ProtocolFlow from './components/ProtocolFlow.vue'
import MemoryLab from './components/MemoryLab.vue'
import RecallLab from './components/RecallLab.vue'
import GraphLab from './components/GraphLab.vue'
import MultiAgentLab from './components/MultiAgentLab.vue'
import TrifectaLab from './components/TrifectaLab.vue'
import Cards from './components/Cards.vue'
import Steps from './components/Steps.vue'
import Compare from './components/Compare.vue'
import Timeline from './components/Timeline.vue'
import Resources from './components/Resources.vue'
import RunOutput from './components/RunOutput.vue'
import CodeFold from './components/CodeFold.vue'
import ContextBudget from './components/ContextBudget.vue'
import PPOClipLab from './components/PPOClipLab.vue'
import DPOLab from './components/DPOLab.vue'
import TrainingPipelineLab from './components/TrainingPipelineLab.vue'
import ShotLab from './components/ShotLab.vue'
import PositionLab from './components/PositionLab.vue'
import CourseHome from './components/CourseHome.vue'

export default {
  extends: DefaultTheme,
  Layout: defineComponent({
    setup() {
      // Новий вигляд: кольорова пляма вгорі сторінки (aura) і закріплений колір під меню (glow); над заголовком лекції — кнопка презентації.
      // Повноекранна презентація — окрема сторінка /slides/NN зі своїм макетом (layout: deck).
      const { frontmatter } = useData()
      const route = useRoute()
      // Вікно пошуку лежить у body, тож клас кольору лекції повторюємо там; відкриту лекцію меню показує одразу.
      const sync = async () => {
        const b = document.body.classList
        b.remove(...[...b].filter(c => c.startsWith('t-')))
        const t = /\bt-\S+/.exec(frontmatter.value.pageClass || '')?.[0]
        if (t) b.add(t)
        await nextTick()
        const bar = document.querySelector<HTMLElement>('.VPSidebar'), on = bar?.querySelector<HTMLElement>('.level-1.is-active')
        if (!bar || !on) return
        const a = bar.getBoundingClientRect(), c = on.getBoundingClientRect()
        if (c.top < a.top + 40 || c.bottom > a.bottom - 40) bar.scrollTop += c.top - a.top - bar.clientHeight / 2
      }
      onMounted(() => { sync(); watch(() => route.path, sync, { flush: 'post' }) })
      return () => frontmatter.value.layout === 'deck' ? h(Deck) : h(DefaultTheme.Layout, null, {
        'layout-top': () => ['aura', 'glow'].map(c => h('div', { class: c, 'aria-hidden': 'true' })),
        'nav-bar-content-before': () => h(PanelToggle, { side: 'left' }),
        'nav-bar-content-after': () => h(PanelToggle, { side: 'right' }),
        'doc-before': () => h(PresButton),
      })
    },
  }),
  enhanceApp({ app }) {
    app.component('Figure', Figure)
    app.component('LabHead', LabHead)
    app.component('LabLinks', LabLinks)
    app.component('LabNav', LabNav)
    app.component('LabRel', LabRel)
    app.component('LabSteps', LabSteps)
    app.component('Slide', Slide)
    app.component('Related', Related)
    app.component('TraceLab', TraceLab)
    app.component('TokenizerLab', TokenizerLab)
    app.component('SamplingLab', SamplingLab)
    app.component('CosineLab', CosineLab)
    app.component('AttentionLab', AttentionLab)
    app.component('KVCacheLab', KVCacheLab)
    app.component('ContextCostLab', ContextCostLab)
    app.component('ScalingLab', ScalingLab)
    app.component('SystemMap', SystemMap)
    app.component('LatencyLab', LatencyLab)
    app.component('LoadLab', LoadLab)
    app.component('CILab', CILab)
    app.component('PassKLab', PassKLab)
    app.component('PromptAnatomy', PromptAnatomy)
    app.component('ChunkingLab', ChunkingLab)
    app.component('FopParseLab', FopParseLab)
    app.component('FopChunkLab', FopChunkLab)
    app.component('FopSearchLab', FopSearchLab)
    app.component('FopPromptView', FopPromptView)
    app.component('FopEvalLab', FopEvalLab)
    app.component('FopRewriteLab', FopRewriteLab)
    app.component('FopRewritePrompt', FopRewritePrompt)
    app.component('GpuBudgetLab', GpuBudgetLab)
    app.component('QuantLab', QuantLab)
    app.component('BatchLab', BatchLab)
    app.component('FopFaithLab', FopFaithLab)
    app.component('AgentLoopLab', AgentLoopLab)
    app.component('ToolSpecLab', ToolSpecLab)
    app.component('MxNLab', MxNLab)
    app.component('ReActLab', ReActLab)
    app.component('ProtocolFlow', ProtocolFlow)
    app.component('MemoryLab', MemoryLab)
    app.component('RecallLab', RecallLab)
    app.component('GraphLab', GraphLab)
    app.component('MultiAgentLab', MultiAgentLab)
    app.component('TrifectaLab', TrifectaLab)
    app.component('Cards', Cards)
    app.component('Steps', Steps)
    app.component('Compare', Compare)
    app.component('Timeline', Timeline)
    app.component('Resources', Resources)
    app.component('RunOutput', RunOutput)
    app.component('CodeFold', CodeFold)
    app.component('ContextBudget', ContextBudget)
    app.component('PPOClipLab', PPOClipLab)
    app.component('DPOLab', DPOLab)
    app.component('TrainingPipelineLab', TrainingPipelineLab)
    app.component('ShotLab', ShotLab)
    app.component('PositionLab', PositionLab)
    app.component('CourseHome', CourseHome)
  },
} satisfies Theme
