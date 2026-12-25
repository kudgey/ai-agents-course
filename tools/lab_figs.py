#!/usr/bin/env python3
"""Рисунки до теорії лабораторних: python3 tools/lab_figs.py [--pdf ТЕКА/figs] [--only l2]"""
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from labfig import *  # noqa: E402,F403


def l1_latency(m):
    """Префіл і декод на осі часу; числа умовні: TTFT 0,4 с, TPOT 0,05 с, 12 токенів."""
    ttft, tpot, n = .4, .05, 12
    fig, ax = plt.subplots(figsize=(WM, 2.35) if m else (W, 2.0))
    ax.barh(0, ttft, .5, color=TINT[AMBER], ec=AMBER, lw=1.3)
    ax.text(ttft / 2, 0, 'префіл:\nвесь запит\nодразу' if m else 'префіл: весь запит одразу', ha='center', va='center', weight='bold', fontsize=8.6 if m else 9.5)
    for i in range(n):
        ax.barh(0, tpot * .84, .5, left=ttft + i * tpot + tpot * .08, color=TINT[VIOLET], ec=VIOLET, lw=1.1)
        if not m or i % 2 == 0:
            ax.text(ttft + (i + .5) * tpot, 0, str(i + 1), ha='center', va='center', fontsize=8.5)
    total = ttft + tpot * n
    ax.text(ttft + tpot * n / 2, .36, 'декод: токен за токеном', ha='center', va='bottom', weight='bold')
    for x0, x1, y, s, c in ((0, ttft, -.5, 'TTFT = 0,4 с', AMBER), (ttft, total, -.5, '12 × TPOT = 0,6 с' if m else 'TPOT · N = 0,05 · 12 = 0,6 с', VIOLET), (0, total, -.98, 'T = TTFT + TPOT · N = 1,0 с', INK)):
        ax.annotate('', (x0, y), (x1, y), arrowprops=dict(arrowstyle='<|-|>', color=c, lw=1.2, shrinkA=0, shrinkB=0))
        ax.text((x0 + x1) / 2, y - .07, s, ha='center', va='top', fontsize=9)
    ax.set(xlim=(-.01, total + .01), ylim=(-1.3, .65))
    ax.axis('off')
    return fig


def l1_errors(m):
    rows = [('Транспортна', 'виклик не дійшов', 'повторити\nіз затримкою', GREEN), ('Схемна', 'не лягла в контракт', 'повторити ≤ 2 разів\nз текстом помилки', GREEN),
            ('Доменна', 'форма правильна,\nправило порушено', 'не повторювати:\nконтрольована відмова', RED), ('Відмова моделі', 'законна відповідь', 'не повторювати:\nобробити як відповідь', RED)]
    if m:
        fig, ax = canvas(WM, 4.0)
        note(ax, .8, 3.88, 'ЩО СТАЛОСЯ', GRAY, 8.2, weight='bold')
        note(ax, 2.75, 3.88, 'ЩО РОБИТЬ КЛІЄНТ', GRAY, 8.2, weight='bold')
        for i, (a, b, r, c) in enumerate(rows):
            y = 2.85 - i * .94
            box(ax, .02, y, 1.6, .82, a, b, GRAY)
            arrow(ax, (1.64, y + .41), (1.95, y + .41))
            box(ax, 1.97, y, 1.6, .82, '', r, c, fs=9.6)
        return fig
    fig, ax = canvas(W, 2.75)
    box(ax, 2.5, 2.25, 1.8, .45, 'Помилка виклику', c=AMBER)
    for i, (a, b, r, c) in enumerate(rows):
        x = .02 + i * 1.7
        path(ax, [(3.4, 2.25), (3.4, 2.08), (x + .83, 2.08), (x + .83, 1.86)])
        box(ax, x, 1.1, 1.64, .75, a, b, GRAY)
        arrow(ax, (x + .83, 1.08), (x + .83, .72))
        box(ax, x, .02, 1.64, .7, '', r, c, fs=9.6)
    return fig


def l2_pipeline(m):
    steps = [('Документи', 'накази, PDF', GRAY), ('Чанки', 'текст + джерело,\nрозділ, дата', AMBER)]
    if m:
        fig, ax = canvas(WM, 5.6)
        box(ax, .02, 4.95, 1.6, .6, *steps[0][:2], steps[0][2])
        box(ax, 1.98, 4.95, 1.6, .6, *steps[1][:2], steps[1][2])
        arrow(ax, (1.64, 5.25), (1.96, 5.25))
        arrow(ax, (2.4, 4.94), (1.1, 4.5)); arrow(ax, (2.8, 4.94), (2.8, 4.5))
        box(ax, .02, 3.8, 1.65, .7, 'BM25', 'збіг слів', TEAL); box(ax, 1.93, 3.8, 1.65, .7, 'Щільний пошук', 'збіг змісту', VIOLET)
        arrow(ax, (.85, 3.78), (1.4, 3.42)); arrow(ax, (2.75, 3.78), (2.2, 3.42))
        for y, a, b, c in ((2.82, 'RRF', 'один список за рангами', GRAY), (1.88, 'Реранкер', 'кілька десятків → 5 кращих', GRAY), (.94, 'Модель', 'відповідає лише з контексту', GRAY)):
            box(ax, .55, y, 2.5, .6, a, b, c)
        arrow(ax, (1.8, 2.8), (1.8, 2.49)); arrow(ax, (1.8, 1.86), (1.8, 1.55)); arrow(ax, (1.8, .92), (1.8, .62))
        box(ax, .02, .02, 3.56, .58, 'Відповідь із цитатами [чанк 3]', 'або відмова, якщо контексту немає', GREEN)
        return fig
    fig, ax = canvas(W, 2.75)
    box(ax, .02, 1.72, 1.15, .7, *steps[0][:2], steps[0][2]); box(ax, 1.45, 1.72, 1.4, .7, *steps[1][:2], steps[1][2])
    arrow(ax, (1.18, 2.07), (1.44, 2.07))
    box(ax, 3.2, 2.08, 1.55, .62, 'BM25', 'збіг слів', TEAL); box(ax, 3.2, 1.36, 1.55, .62, 'Щільний пошук', 'збіг змісту', VIOLET)
    arrow(ax, (2.86, 2.15), (3.19, 2.37)); arrow(ax, (2.86, 1.98), (3.19, 1.7))
    box(ax, 5.2, 1.72, 1.55, .7, 'RRF', 'один список\nза рангами', GRAY)
    arrow(ax, (4.76, 2.37), (5.19, 2.15)); arrow(ax, (4.76, 1.7), (5.19, 1.98))
    box(ax, 4.95, .3, 1.8, .7, 'Реранкер', 'кілька десятків\n→ 5 кращих', GRAY); arrow(ax, (5.97, 1.7), (5.97, 1.01))
    box(ax, 2.75, .3, 1.8, .7, 'Модель', 'відповідає лише\nз контексту', GRAY); arrow(ax, (4.94, .65), (4.56, .65))
    box(ax, .02, .3, 2.35, .7, 'Відповідь із цитатами [чанк 3]', 'або відмова,\nякщо контексту немає', GREEN, fs=9.2); arrow(ax, (2.74, .65), (2.38, .65))
    return fig


def l2_rrf(m):
    """RRF на двох списках: оцінки пораховано за формулою з k = 60."""
    a, b = ['Ч7', 'Ч2', 'Ч9', 'Ч4'], ['Ч2', 'Ч5', 'Ч7', 'Ч1']
    score = {d: sum(1 / (60 + r.index(d) + 1) for r in (a, b) if d in r) for d in dict.fromkeys(a + b)}
    top = sorted(score, key=lambda d: -score[d])[:4]
    fig, ax = canvas(WM, 4.2) if m else canvas(W, 2.35)
    pos = [(.02, 2.2), (1.9, 2.2), (.3, .02)] if m else [(.02, .05), (1.85, .05), (3.95, .05)]
    for (x, y), t, lst, c in ((pos[0], 'BM25', a, TEAL), (pos[1], 'Щільний пошук', b, VIOLET)):
        note(ax, x + .82, y + 1.9, t, INK, 9.5, weight='bold')
        for i, d in enumerate(lst):
            hot = d in ('Ч2', 'Ч7')
            box(ax, x, y + 1.32 - i * .42, 1.64, .37, c=c if hot else GRAY)
            note(ax, x + .15, y + 1.505 - i * .42, f'ранг {i + 1}', ha='left')
            note(ax, x + 1.48, y + 1.505 - i * .42, d, INK, 9.5, ha='right', weight='bold' if hot else 'normal')
    x, y = pos[2]
    w = 3.0 if m else 2.8
    note(ax, x + w / 2, y + 1.9, 'Після RRF, k = 60', INK, 9.5, weight='bold')
    for i, d in enumerate(top):
        hot = d in ('Ч2', 'Ч7')
        ax.add_patch(Rectangle((x + .45, y + 1.38 - i * .42), (w - 1.2) * score[d] / score[top[0]], .24, fc=GREEN if hot else '#c3c4d0'))
        note(ax, x + .35, y + 1.5 - i * .42, d, INK, 9.5, ha='right', weight='bold' if hot else 'normal')
        note(ax, x + .52 + (w - 1.2) * score[d] / score[top[0]], y + 1.5 - i * .42, f'{score[d]:.4f}'.replace('.', ','), ha='left')
    if m:
        arrow(ax, (.84, 2.2), (1.3, 2.02)); arrow(ax, (2.72, 2.2), (2.3, 2.02))
    else:
        arrow(ax, (3.55, .97), (3.95, .97))
    return fig


def l2_paired(m):
    """Парний bootstrap на змодельованих Recall@5: 40 запитів, спільна складність запиту."""
    rng = np.random.default_rng(4)
    hard = rng.beta(1.6, 1.2, 40)
    a = np.clip(hard + rng.normal(0, .05, 40), 0, 1)
    b = np.clip(hard + .06 + rng.normal(0, .05, 40), 0, 1)
    idx = rng.integers(0, 40, (10000, 40))
    ci = [np.percentile(v[idx].mean(1), [2.5, 97.5]) for v in (a, b, b - a)]
    fig, ax = plt.subplots(2, 1, figsize=(WM, 2.9) if m else (W, 2.5), layout='constrained', height_ratios=(2, 1.15))
    for y, v, c, k in ((1, a, TEAL, 0), (0, b, VIOLET, 1)):
        ax[0].plot(ci[k], [y, y], color=c, lw=3, solid_capstyle='round'); ax[0].plot(v.mean(), y, 'o', color=c, ms=8, mec='white')
    ax[0].set(yticks=(1, 0), yticklabels=('конфіг. А', 'конфіг. Б'), ylim=(-.6, 1.6), title='Окремі інтервали перекриваються')
    ax[1].plot(ci[2], [0, 0], color=GREEN, lw=3, solid_capstyle='round'); ax[1].plot((b - a).mean(), 0, 'o', color=GREEN, ms=8, mec='white')
    ax[1].axvline(0, color=SOFT, lw=1, ls='--')
    ax[1].set(yticks=(0,), yticklabels=('Б − А',), ylim=(-.7, .7), title='Інтервал різниці не містить нуля', xlabel='Recall@5, 95 % інтервал (змодельовані дані)')
    mid = (a.mean() + b.mean()) / 2
    ax[0].set_xlim(mid - .16, mid + .16); ax[1].set_xlim(-.16, .16)
    for x in ax:
        x.grid(axis='x'); x.tick_params(axis='y', length=0); comma(x, y=False, nx=2)
    return fig


def l3_loop(m):
    if m:
        fig, ax = canvas(WM, 4.75)
        box(ax, .55, 4.12, 2.5, .58, 'Задача', 'мета, права, бюджет', GRAY)
        box(ax, .55, 3.02, 2.5, .72, 'Модель', 'обирає наступний крок', VIOLET); arrow(ax, (1.8, 4.1), (1.8, 3.75))
        box(ax, .02, 1.55, 1.62, .9, 'Інструмент', 'типізований\nконтракт', TEAL)
        box(ax, 1.95, 1.55, 1.62, .9, 'Спостереження', 'результат\nабо помилка', AMBER)
        arrow(ax, (1.1, 3.0), (.83, 2.46)); note(ax, .55, 2.75, 'виклик'); arrow(ax, (1.65, 2.0), (1.94, 2.0)); arrow(ax, (2.76, 2.46), (2.5, 3.0)); note(ax, 3.12, 2.75, 'контекст')
        box(ax, .02, .72, 3.55, .55, '', 'ліміт кроків · ліміт часу · перелік дій · детектор повтору', RED, True, fs=8.7)
        box(ax, .02, .02, 1.72, .58, 'Готово', 'критерій виконано', GREEN); box(ax, 1.85, .02, 1.72, .58, 'Зупинка', 'передати людині', RED)
        return fig
    fig, ax = canvas(W, 2.9)
    ax.add_patch(FancyBboxPatch((1.5, .62), 3.42, 2.2, boxstyle='round,pad=0,rounding_size=.12', fc='white', ec=RED, ls='--', lw=1.3))
    box(ax, .02, 1.95, 1.12, .7, 'Задача', 'мета, права,\nбюджет', GRAY)
    box(ax, 2.35, 1.98, 1.72, .66, 'Модель', 'обирає крок', VIOLET); arrow(ax, (1.15, 2.3), (2.34, 2.3))
    box(ax, 1.62, .78, 1.45, .7, 'Інструмент', 'типізований\nконтракт', TEAL); box(ax, 3.36, .78, 1.45, .7, 'Спостереження', 'результат\nабо помилка', AMBER)
    arrow(ax, (2.75, 1.97), (2.35, 1.49)); note(ax, 2.2, 1.77, 'виклик'); arrow(ax, (3.08, 1.13), (3.35, 1.13)); arrow(ax, (4.08, 1.49), (3.68, 1.97)); note(ax, 4.33, 1.77, 'контекст')
    note(ax, 3.21, .4, 'межі поза моделлю: ліміт кроків, ліміт часу, перелік дій, детектор повтору', RED, 8.8)
    box(ax, 5.3, 1.95, 1.48, .7, 'Готово', 'критерій\nвиконано', GREEN); arrow(ax, (4.08, 2.3), (5.29, 2.3))
    box(ax, 5.3, .78, 1.48, .7, 'Зупинка', 'зібране віддати,\nпередати людині', RED); arrow(ax, (4.93, 1.13), (5.29, 1.13), RED)
    return fig


def l3_checkpoint(m):
    fig, ax = canvas(WM, 3.3) if m else canvas(W, 2.35)
    w, x0, g = (.72, .12, .9) if m else (1.0, .95, 1.5)
    y1, y2 = (2.2, .72) if m else (1.45, .35)
    names = ['Пошук', 'План', 'Лист', 'Звіт']
    for y, t in ((y1, 'Запуск 1'), (y2, 'Запуск 2')):
        note(ax, .02, y + (.72 if m else .22), t, INK, 9.5, ha='left', weight='bold')
    for i, n in enumerate(names):
        x = x0 + i * g
        box(ax, x, y1, w, .45, n, c=(GREEN, GREEN, RED, GRAY)[i], dash=i == 3)
        box(ax, x, y2, w, .45, n, c=(GRAY, GRAY, AMBER, GREEN)[i], dash=i < 2)
        if i < 3:
            for y in (y1, y2):
                arrow(ax, (x + w, y + .22), (x + g, y + .22), '#c3c4d0' if (y == y1 and i == 2) or (y == y2 and i == 0) else SOFT)
        if i < 2:
            ax.plot(x + w + (g - w) / 2, y1 - .13, 'D', color=TEAL, ms=7, zorder=5)
    note(ax, x0 + g + w + (g - w) / 2 + .02, y1 - .36, 'знімок', TEAL, 8.8)
    note(ax, x0 + 2 * g + w / 2, y1 + .58, 'збій після відправлення', RED, 8.8)
    path(ax, [(x0 + g + w + (g - w) / 2, y1 - .46), (x0 + g + w + (g - w) / 2, y2 + .26)], TEAL, True)
    note(ax, x0 + 2 * g + w / 2 + (0 if not m else -.1), y2 - (.2 if not m else .32), 'вузол виконається ще раз:\nключ ідемпотентності не дасть\nнадіслати другий лист' if m else 'вузол виконається ще раз: ключ ідемпотентності не дасть надіслати другий лист', AMBER, 8.8)
    return fig


def l4_mn(m):
    """4 застосунки і 5 систем: 20 конекторів проти 9 підключень."""
    M, N = 4, 5
    fig, ax = canvas(WM, 4.9) if m else canvas(W, 2.6)
    for k in range(2):
        x0, y0 = (.2, 2.55 - k * 2.5) if m else (.02 + k * 3.45, .05)
        note(ax, x0 + 1.55, y0 + 2.27, ('Окремі конектори: 4 · 5 = 20', 'Спільний протокол: 4 + 5 = 9')[k], INK, 9.8, weight='bold')
        A = [(x0 + .5, y0 + 1.75 - i * .5) for i in range(M)]
        B = [(x0 + 2.6, y0 + 1.85 - i * .43) for i in range(N)]
        if k == 0:
            for a in A:
                for b in B:
                    ax.plot(*zip(a, b), color=RED, lw=1, alpha=.55, zorder=1)
        else:
            for p in A + B:
                ax.plot((p[0], x0 + 1.55), (p[1], y0 + 1.0 + (p[1] - y0 - 1) * .55), color=GREEN, lw=1.5, zorder=1)
            box(ax, x0 + 1.22, y0 + .3, .66, 1.4, 'MCP', c=GREEN)
        for i, p in enumerate(A):
            box(ax, p[0] - .5, p[1] - .17, .85, .34, '', f'застос. {i + 1}', VIOLET, fs=9.2)
        for i, p in enumerate(B):
            box(ax, p[0] - .3, p[1] - .16, .9, .32, '', f'система {i + 1}', TEAL, fs=9.2)
    return fig


def l4_passk(m):
    """Дві вибірки задач з однаковою середньою точністю 75 %."""
    k = np.arange(1, 9)
    same, split = np.full(4, .75), np.array([1, 1, 1, 0.])
    fig, ax = panels(2, m, 2.65, 2.45, sharey=True)
    for a, p, t in ((ax[0], same, 'Кожна задача вдається у 75 %'), (ax[1], split, '3 задачі з 4 вдаються завжди')):
        any_, all_ = [(1 - (1 - p) ** i).mean() * 100 for i in k], [(p ** i).mean() * 100 for i in k]
        a.plot(k, any_, '-o', color=TEAL, ms=5, label='pass@k: хоч раз із k'); a.plot(k, all_, '--s', color=RED, ms=5, label=r'pass$^k$: усі k разів')
        a.set(title=t, xlabel='k, кількість спроб', ylim=(0, 107), xticks=k); a.grid(axis='y')
    ax[0].text(8, all_[0] * 0 + 15, '10 %', ha='right', color=INK, fontsize=9); ax[0].text(8, 90, '≈ 100 %', ha='right', color=INK, fontsize=9)
    ax[1].text(4.5, 64, 'обидві метрики дорівнюють 75 %', ha='center', fontsize=9)
    ax[0].set_ylabel('успішних задач, %'); ax[0].legend(loc=(.36, .42), fontsize=8.5)
    if m:
        ax[0].legend(loc=(.33, .4)); ax[1].set_ylabel('успішних задач, %')
    return fig


def l5_flow(m):
    if m:
        fig, ax = canvas(WM, 4.9)
        for y, a, b, c in ((4.25, 'Тригер', 'лист, форма, розклад', GRAY), (3.35, 'Перевірка', 'дубль? формат?', AMBER), (2.45, 'Агент', 'модель обирає дію', VIOLET), (1.2, 'Людина', 'підтверджує незворотне', AMBER), (.1, 'Дія назовні', 'лист, запис у базу', GREEN)):
            box(ax, .02, y, 2.05, .62, a, b, c)
        for a, b in ((4.23, 3.98), (3.33, 3.08), (2.43, 1.83), (1.18, .73)):
            arrow(ax, (1.04, a), (1.04, b))
        note(ax, 1.12, 2.13, 'чернетка дії', ha='left')
        box(ax, 2.45, .1, 1.12, .95, 'Шлях\nпомилки', 'журнал,\nсповіщення', RED)
        ax.plot((2.09, 3.0), (3.66, 3.66), color=RED, lw=1.4); ax.plot((2.09, 3.0), (2.76, 2.76), color=RED, lw=1.4); path(ax, [(3.0, 3.66), (3.0, 1.06)], RED); path(ax, [(2.09, .4), (2.44, .4)], RED)
        note(ax, 2.54, 3.8, 'збій', RED); note(ax, 2.5, 2.9, 'код 500', RED)
        return fig
    fig, ax = canvas(W, 2.1)
    names = [('Тригер', 'лист, форма,\nрозклад', GRAY), ('Перевірка', 'дубль?\nформат?', AMBER), ('Агент', 'модель\nобирає дію', VIOLET), ('Людина', 'підтверджує\nнезворотне', AMBER), ('Дія назовні', 'лист, запис\nу базу', GREEN)]
    for i, (a, b, c) in enumerate(names):
        x = .02 + i * 1.39
        box(ax, x, 1.25, 1.14, .8, a, b, c)
        if i < 4:
            arrow(ax, (x + 1.15, 1.65), (x + 1.38, 1.65))
    for i, s in ((1, 'дубль, збій'), (2, 'ліміт, код 500'), (4, 'сервіс не відповів')):
        x = .02 + i * 1.39 + .57
        arrow(ax, (x, 1.24), (x, .56), RED); note(ax, x + (.07 if i < 4 else -.07), .92, s, RED, ha='left' if i < 4 else 'right')
    box(ax, 1.41, .02, 5.3, .53, 'Шлях помилки', 'журнал, сповіщення, безпечна зупинка', RED)
    return fig


def l5_trifecta(m):
    fig, ax = canvas(WM, 3.35) if m else canvas(W, 2.85)
    cx, cy, r = (1.8, 1.75, .92) if m else (2.3, 1.42, .86)
    pts = [(cx, cy + .52), (cx - .56, cy - .4), (cx + .56, cy - .4)]
    for p, c in zip(pts, (AMBER, TEAL, VIOLET)):
        ax.add_patch(Circle(p, r, fc=c, alpha=.16, ec='none')); ax.add_patch(Circle(p, r, fc='none', ec=c, lw=1.5))
    for (x, y), s in zip(((cx, cy + .98), (cx - .92, cy - .62), (cx + .92, cy - .62)), 'ABC'):
        note(ax, x, y, s, INK, 14, weight='bold')
    note(ax, cx, cy - .08, 'витік', RED, 10.5, weight='bold')
    if m:
        for (x, y, s, ha) in ((1.8, 3.28, 'A: доступ до приватних даних', 'center'), (.02, .26, 'B: контакт із\nнедовіреним текстом', 'left'), (3.58, .26, 'C: канал\nназовні', 'right')):
            note(ax, x, y, s, INK, 9.3, ha=ha)
        return fig
    for y, t, s, c in ((2.1, 'A  приватні дані', 'база клієнтів, пошта', AMBER), (1.4, 'B  недовірений текст', 'вхідний лист, файл, рядок таблиці', TEAL), (.7, 'C  канал назовні', 'вузол відправлення листа, HTTP-запит', VIOLET)):
        ax.plot((3.98, 3.98), (y - .06, y + .4), color=c, lw=3)
        note(ax, 4.12, y + .3, t, INK, 9.8, ha='left', weight='bold'); note(ax, 4.12, y + .05, s, ha='left')
    note(ax, 3.95, .22, 'дозволено не більше двох кіл за сеанс', RED, 9.3, ha='left')
    return fig


FIGS = [l1_latency, l1_errors, l2_pipeline, l2_rrf, l2_paired, l3_loop, l3_checkpoint, l4_mn, l4_passk, l5_flow, l5_trifecta]
if __name__ == '__main__':
    main(FIGS, Path(__file__).resolve().parent.parent)
