// Кирилиця у формулах. Шрифт MathJax її не має, тож літери малюються системним serif,
// а їхню ширину MathJax на сервері вважає однаковою (0,6 em) — слова виходять розрядженими.
// Тут — справжні ширини літер Times New Roman, у частках em.
import { createRequire } from 'node:module'
const { LiteAdaptor } = createRequire(import.meta.url)('mathjax-full/js/adaptors/liteAdaptor.js')

const W: Record<string, number> = {}
for (const [w, chars] of [
  [.278, 'ії'], [.333, 'ІЇ’'], [.351, 'ґ'], [.395, 'з'], [.41, 'г'], [.429, 'є'], [.437, 'т'], [.444, 'аес'], [.45, 'Ґ'],
  [.456, 'ь'], [.46, 'я'], [.472, 'в'], [.486, 'к'], [.499, 'л'], [.5, 'орухЗч'], [.509, 'бд'], [.535, 'ийнпц'],
  [.556, 'Р'], [.574, 'БЬ'], [.578, 'Г'], [.611, 'ЕТ'], [.633, 'м'], [.648, 'фЧ'], [.66, 'Є'], [.667, 'ВКСЯ'], [.68, 'ЛД'],
  [.691, 'ж'], [.708, 'У'], [.722, 'АИЙНОПХЦ'], [.747, 'ю'], [.77, 'шщ'], [.79, 'Ф'], [.889, 'МЖ'], [1.02, 'ШЩЮ']
] as [number, string][]) for (const c of chars) W[c] = w

const nodeSize = LiteAdaptor.prototype.nodeSize
LiteAdaptor.prototype.nodeSize = function (node: unknown, em?: number, local?: boolean) {
  const chars = [...(this.textContent(node) as string)]
  if (!chars.length || !chars.every((c) => c in W)) return nodeSize.call(this, node, em, local)
  return [chars.reduce((s, c) => s + W[c], 0), this.options.unknownCharHeight]
}
