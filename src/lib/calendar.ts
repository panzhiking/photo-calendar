import type { Lang } from '../i18n'
import type { Holiday } from '../data'
import { holidaysFor, monthNames, weekdays } from '../data'

export interface Cell { day: number | null; holiday?: Holiday }

// year 必须由调用方传入（用户选中的年份），不要在这里读默认值。
export function monthCells(month: number, weekStartsOn: 0 | 1, showHolidays: boolean, year: number): Cell[] {
  const first = new Date(year, month, 1).getDay()
  const days = new Date(year, month + 1, 0).getDate()
  const offset = (first - weekStartsOn + 7) % 7
  const total = Math.ceil((offset + days) / 7) * 7
  const hols = showHolidays ? holidaysFor(year).filter((h) => h.month === month) : []
  const cells: Cell[] = []
  for (let i = 0; i < total; i++) {
    const day = i - offset + 1
    if (day < 1 || day > days) { cells.push({ day: null }); continue }
    cells.push({ day, holiday: hols.find((h) => h.day === day) })
  }
  return cells
}

export function weekdayOrder(weekStartsOn: 0 | 1, lang: Lang): string[] {
  const w = weekdays[lang]
  return weekStartsOn === 0 ? w : [...w.slice(1), w[0]]
}

export function monthLabel(month: number, lang: Lang): string {
  return monthNames[lang][month]
}

export function holidayLabel(h: Holiday, lang: Lang): string {
  return lang === 'zh' ? h.nameZh : h.name
}
