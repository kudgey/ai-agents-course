// Ключ сторінки — номер лекції, «home» чи «labs»; клас t-<ключ> задає її кольори --tc, --tc2 і колір тексту --tct
// (theme/look.css, course-gamma-2026/tools/gen_look.py). Декоративних значків на сайті немає (рішення користувача, 24.12.2026).
export const lookKey = (path: string) =>
  /^lectures\/(\d\d)\.md$/.exec(path)?.[1] ?? (path === 'labs.md' || path.startsWith('labs/') ? 'labs' : 'home')
