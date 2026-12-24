import { defineConfig } from 'vitepress'
import { icon, lookKey } from './look'
import './formulas'

// Той самий base потрібен і для тегів у <head>: вони не проходять через withBase.
const base = process.env.BASE ?? '/'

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
  transformPageData(page) {
    page.frontmatter.pageClass = `nd t-${lookKey(page.relativePath)}`
  },
  markdown: {
    math: true,
    lineNumbers: true,
    theme: { light: 'github-light', dark: 'github-dark' },
    image: { lazyLoading: true }
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: base + 'favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#f5f5f7' }],
    ['meta', { property: 'og:title', content: 'Прикладні AI-агенти та LLM-орієнтовані системи' }],
  ],
  themeConfig: {
    outline: { level: [2, 3], label: 'На цій сторінці' },
    nav: [
      { text: 'Лекції', link: '/lectures/01' },
      { text: 'Лабораторні', link: '/labs' }
    ],
    sidebar: [
      { text: 'Курс', items: [
        { text: `${icon('home')}<span class="tx">Огляд і структура</span>`, link: '/' },
        { text: `${icon('labs')}<span class="tx">Лабораторні роботи</span>`, link: '/labs' }
      ]},
    {
      text: "Блок A · Модель як компонент системи",
      collapsed: false,
      items: [
        { text: `${icon('01')}<span class="tx">01 · Велика мовна модель: архітектура Transformer і поведінка в системі</span>`, link: "/lectures/01" },
        { text: `${icon('02')}<span class="tx">02 · Токени, embeddings і attention: що модель бачить на вході</span>`, link: "/lectures/02" },
        { text: `${icon('03')}<span class="tx">03 · Як навчають модель: pre-training, вирівнювання та декодування</span>`, link: "/lectures/03" },
        { text: `${icon('04')}<span class="tx">04 · Промпт-інженерія та керування контекстом</span>`, link: "/lectures/04" },
        { text: `${icon('05')}<span class="tx">05 · Structured outputs: як зробити відповідь моделі придатною для коду</span>`, link: "/lectures/05" }
      ]
    },
    {
      text: "Блок B · Знання поза вагами: RAG",
      collapsed: false,
      items: [
        { text: `${icon('06')}<span class="tx">06 · Векторний пошук: як знайти потрібний фрагмент серед мільйона</span>`, link: "/lectures/06" },
        { text: `${icon('07')}<span class="tx">07 · Архітектура RAG: від документа до відповіді з цитатою</span>`, link: "/lectures/07" },
        { text: `${icon('08')}<span class="tx">08 · Якість RAG: переписування запиту, реранкування та вимірювання</span>`, link: "/lectures/08" }
      ]
    },
    {
      text: "Блок C · Де і за скільки виконується",
      collapsed: false,
      items: [
        { text: `${icon('09')}<span class="tx">09 · Локальні та відкриті моделі: пам'ять, квантизація, сервінг</span>`, link: "/lectures/09" },
        { text: `${icon('10')}<span class="tx">10 · Production-архітектура LLM-сервісу: потужність, кеші, деградація</span>`, link: "/lectures/10" }
      ]
    },
    {
      text: "Блок D · Агент як керований цикл",
      collapsed: false,
      items: [
        { text: `${icon('11')}<span class="tx">11 · Агент як керований цикл: стан, бюджети, межа автономії</span>`, link: "/lectures/11" },
        { text: `${icon('12')}<span class="tx">12 · Tool use і ReAct: як модель просить систему діяти</span>`, link: "/lectures/12" },
        { text: `${icon('13')}<span class="tx">13 · MCP і A2A: спільний протокол замість власних конекторів</span>`, link: "/lectures/13" },
        { text: `${icon('14')}<span class="tx">14 · Пам'ять агента і довготривалі процеси</span>`, link: "/lectures/14" },
        { text: `${icon('15')}<span class="tx">15 · Графові агенти: явний стан, checkpoint і людина в контурі</span>`, link: "/lectures/15" }
      ]
    },
    {
      text: "Блок E · Масштаб, докази, ризик",
      collapsed: false,
      items: [
        { text: `${icon('16')}<span class="tx">16 · Мультиагентні системи: коли другий агент окупається</span>`, link: "/lectures/16" },
        { text: `${icon('17')}<span class="tx">17 · Оцінювання та observability agentic-систем</span>`, link: "/lectures/17" },
        { text: `${icon('18')}<span class="tx">18 · Безпека агентів і доказ готовності системи</span>`, link: "/lectures/18" }
      ]
    }
    ],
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
  vite: { server: { fs: { allow: ['..'] } } }
})
