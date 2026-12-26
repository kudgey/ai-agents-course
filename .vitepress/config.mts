import { defineConfig } from 'vitepress'
import { readdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { lookKey } from './look'
import { labsMenu } from './labs'
import { selfcheck } from './selfcheck'
import { ogHead, ogText } from './og'
import { related } from './theme/related'
import './formulas'

// Той самий base потрібен і для тегів у <head>: вони не проходять через withBase.
const base = process.env.BASE ?? '/'

// Лекції, для яких є повноекранна презентація (slides/NN.md): на їхніх сторінках стоїть кнопка «Презентація».
const slidesDir = fileURLToPath(new URL('../slides', import.meta.url))
const slides = existsSync(slidesDir) ? readdirSync(slidesDir).filter(f => /^\d\d\.md$/.test(f)).map(f => f.slice(0, 2)) : []

// Екран презентації — завжди 1280 × 720 і лише масштабується. Мобільні правила віджетів дивляться на ширину
// телефона й перебудовували б його, тож усередині презентації (html.dk-on) вони не діють.
// :where() не додає ваги селектору, тому на звичайних сторінках нічого не змінюється.
const deckKeepsLayout = {
  postcssPlugin: 'deck-keeps-layout',
  Once(css: any) {
    const file = css.source?.input.file || ''
    if (!file.includes('/theme/') || file.includes('node_modules') || file.includes('/deck/')) return
    css.walkAtRules('media', (at: any) => {
      if (!/max-width:\s*[1-7]?\d\dpx/.test(at.params)) return
      at.walkRules((r: any) => {
        r.selectors = r.selectors.map((s: string) => /^(html|:root)\b/.test(s) ? s
          : s.startsWith('.dark ') ? s.replace('.dark ', '.dark:where(:not(.dk-on)) ')
          : `:where(html:not(.dk-on)) ${s}`)
      })
    })
  },
}

export default defineConfig({
  title: 'Прикладні AI-агенти',
  description: 'Курс четвертого року бакалаврату: прикладні AI-агенти та LLM-орієнтовані системи. КПІ, спеціальність F3.',
  lang: 'uk-UA',
  // GitHub Pages у підкаталозі вимагає base='/<репозиторій>/'.
  // Задається змінною оточення, тому той самий код працює і на власному домені.
  base,
  cleanUrls: true,
  srcExclude: ['README.md'],
  // Новий вигляд: клас сторінки nd вмикає theme/design.css, t-NN — кольори лекції (theme/look.css).
  transformHead: ({ pageData }) => ogHead(pageData),
  transformPageData(page) {
    page.description = ogText(page)
    if (page.frontmatter.layout !== 'deck') page.frontmatter.pageClass = `nd t-${lookKey(page.relativePath)}`
    // Картки внизу ведуть лише між лекціями: перед першою лекцією й перед лабораторними «попередньої лекції» немає.
    if (page.relativePath === 'lectures/01.md') page.frontmatter.prev = false
    if (page.relativePath === 'labs.md') page.frontmatter.prev = page.frontmatter.next = false
  },
  markdown: {
    math: true,
    lineNumbers: true,
    theme: { light: 'github-light', dark: 'github-dark' },
    image: { lazyLoading: true },
    // Рядок «Спочатку прочитайте / Продовження теми» — під заголовком лекції.
    config(md) {
      selfcheck(md)
      md.core.ruler.push('related', (state: any) => {
        const n = /^lectures\/(\d\d)\.md$/.exec(state.env?.relativePath || '')?.[1]
        if (!n || !related[n]) return
        // є вступний абзац одразу під заголовком — після нього; немає (далі рисунок) — під самим заголовком
        const h1 = state.tokens.findIndex((t: any) => t.type === 'heading_close' && t.tag === 'h1')
        if (h1 < 0) return
        const at = state.tokens[h1 + 1]?.type === 'paragraph_open' ? h1 + 3 : h1
        const tok = new state.Token('html_block', '', 0)
        tok.content = '<Related />\n'
        state.tokens.splice(at + 1, 0, tok)
      })
    }
  },
  head: [
    // Згорнуті бічні меню (PanelToggle.vue): клас ставимо до першого малювання сторінки.
    ['script', {}, `try{for(const c of ['uk-noleft','uk-noright'])localStorage.getItem(c)&&document.documentElement.classList.add(c)}catch{}`],
    ['link', { rel: 'icon', href: base + 'favicon.ico', sizes: '32x32' }],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: base + 'favicon.svg' }],
    ['link', { rel: 'apple-touch-icon', href: base + 'apple-touch-icon.png' }],
    ['meta', { name: 'theme-color', content: '#f5f5f7' }],
  ],
  themeConfig: {
    slides,
    outline: { level: [2, 3], label: 'На цій сторінці' },
    nav: [
      { text: 'Лекції', link: '/lectures/01', activeMatch: '^/lectures/' },
      { text: 'Лабораторні', link: '/labs', activeMatch: '^/labs' }
    ],
    sidebar: labsMenu([
      { text: 'Курс', items: [
        { text: "Огляд і структура", link: '/' },
        { text: "Лабораторні роботи", link: '/labs' }
      ]},
    {
      text: "Блок A · Модель як компонент системи",
      collapsed: false,
      items: [
        { text: "01 · Велика мовна модель: архітектура Transformer і поведінка в системі", link: "/lectures/01" },
        { text: "02 · Токени, embeddings і attention: що модель бачить на вході", link: "/lectures/02" },
        { text: "03 · Як навчають модель: pre-training, вирівнювання та декодування", link: "/lectures/03" },
        { text: "04 · Промпт-інженерія та керування контекстом", link: "/lectures/04" },
        { text: "05 · Structured outputs: як зробити відповідь моделі придатною для коду", link: "/lectures/05" }
      ]
    },
    {
      text: "Блок B · Знання поза вагами: RAG",
      collapsed: false,
      items: [
        { text: "06 · Векторний пошук: як знайти потрібний фрагмент серед мільйона", link: "/lectures/06" },
        { text: "07 · Архітектура RAG: від документа до відповіді з цитатою", link: "/lectures/07" },
        { text: "08 · Якість RAG: переписування запиту, реранкування та вимірювання", link: "/lectures/08" }
      ]
    },
    {
      text: "Блок C · Де і за скільки виконується",
      collapsed: false,
      items: [
        { text: "09 · Локальні та відкриті моделі: пам'ять, квантизація, сервінг", link: "/lectures/09" },
        { text: "10 · Production-архітектура LLM-сервісу: потужність, кеші, деградація", link: "/lectures/10" }
      ]
    },
    {
      text: "Блок D · Агент як керований цикл",
      collapsed: false,
      items: [
        { text: "11 · Агент як керований цикл: стан, бюджети, межа автономії", link: "/lectures/11" },
        { text: "12 · Tool use і ReAct: як модель просить систему діяти", link: "/lectures/12" },
        { text: "13 · MCP і A2A: спільний протокол замість власних конекторів", link: "/lectures/13" },
        { text: "14 · Пам'ять агента і довготривалі процеси", link: "/lectures/14" },
        { text: "15 · Графові агенти: явний стан, checkpoint і людина в контурі", link: "/lectures/15" }
      ]
    },
    {
      text: "Блок E · Масштаб, докази, ризик",
      collapsed: false,
      items: [
        { text: "16 · Мультиагентні системи: коли другий агент окупається", link: "/lectures/16" },
        { text: "17 · Оцінювання та observability agentic-систем", link: "/lectures/17" },
        { text: "18 · Безпека агентів і доказ готовності системи", link: "/lectures/18" }
      ]
    }
    ]),
    docFooter: { prev: 'Попередня лекція', next: 'Наступна лекція' },
    darkModeSwitchLabel: 'Тема',
    lightModeSwitchTitle: 'Світла тема',
    darkModeSwitchTitle: 'Темна тема',
    sidebarMenuLabel: 'Розділи',
    returnToTopLabel: 'Догори',
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: 'Пошук', buttonAriaLabel: 'Пошук' },
          modal: {
            noResultsText: 'Нічого не знайдено',
            resetButtonTitle: 'Очистити',
            footer: { selectText: 'вибрати', navigateText: 'навігація', closeText: 'закрити' }
          }
        }
      }
    },
    footer: {
      message: 'Матеріали курсу. Схеми з зовнішніх джерел належать їхнім авторам — посилання під кожною ілюстрацією.',
      copyright: 'КПІ ім. Ігоря Сікорського · спеціальність F3 · 2026/2027'
    }
  },
  vite: { server: { fs: { allow: ['..'] } }, css: { postcss: { plugins: [deckKeepsLayout] } } }
})
