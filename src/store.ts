import { create } from 'zustand'
import type { Lang } from './i18n'
import type { Layout, RatioId } from './layouts'
import { DEFAULT_CALENDAR_YEAR } from './year'

export interface MonthData {
  photo: string | null
  caption: string
  note: string
  sticker: string | null
  photoFit: 'cover' | 'contain'
  photoPos: string
  bg: string | null
  layout: Layout | null
}

interface State {
  lang: Lang
  templateId: string
  weekStartsOn: 0 | 1
  showHolidays: boolean
  ratio: RatioId
  // 用户选中的日历年份。初始值来自 DEFAULT_CALENDAR_YEAR，之后完全由用户驱动。
  calendarYear: number
  // 用户是否亲手改过年份。没改过的人，下次打开跟着当时的默认年份走，
  // 避免去年存下的草稿让人在旺季下载到旧年份的日历。
  yearPinned: boolean
  currentMonth: number
  months: MonthData[]
  setLang: (l: Lang) => void
  setTemplate: (id: string) => void
  setWeekStartsOn: (v: 0 | 1) => void
  setRatio: (r: RatioId) => void
  setCalendarYear: (y: number) => void
  toggleHolidays: () => void
  setCurrentMonth: (m: number) => void
  updateMonth: (i: number, patch: Partial<MonthData>) => void
  setPhoto: (i: number, url: string) => void
  clearPhoto: (i: number) => void
  applyTo: (from: number, targets: number[]) => void
  reset: () => void
  applyPreset: (templateId: string, months: MonthData[], ratio?: RatioId) => void
  hydrate: (data: Partial<Persisted>) => void
}

export interface Persisted {
  templateId: string
  weekStartsOn: 0 | 1
  showHolidays: boolean
  ratio: RatioId
  calendarYear: number
  yearPinned?: boolean
  months: MonthData[]
}

const emptyMonth = (): MonthData => ({ photo: null, caption: '', note: '', sticker: null, photoFit: 'cover', photoPos: 'center', bg: null, layout: null })
export const freshMonths = () => Array.from({ length: 12 }, emptyMonth)

const STORAGE_KEY = 'calendar-draft'

function initialLang(): Lang {
  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/zh')) return 'zh'
  return (globalThis as { __PCAL_LANG__?: Lang }).__PCAL_LANG__ ?? 'en'
}

export const useStore = create<State>((set) => ({
  lang: initialLang(),
  templateId: 'warm',
  weekStartsOn: 1,
  showHolidays: true,
  ratio: 'a4-portrait',
  calendarYear: DEFAULT_CALENDAR_YEAR,
  yearPinned: false,
  currentMonth: 0,
  months: freshMonths(),
  setLang: (lang) => set({ lang }),
  setTemplate: (templateId) => set({ templateId }),
  setWeekStartsOn: (weekStartsOn) => set({ weekStartsOn }),
  setRatio: (ratio) => set({ ratio }),
  setCalendarYear: (calendarYear) => set({ calendarYear, yearPinned: true }),
  toggleHolidays: () => set((s) => ({ showHolidays: !s.showHolidays })),
  setCurrentMonth: (currentMonth) => set({ currentMonth }),
  updateMonth: (i, patch) => set((s) => {
    const months = [...s.months]
    months[i] = { ...months[i], ...patch }
    return { months }
  }),
  setPhoto: (i, photo) => set((s) => {
    const months = [...s.months]
    months[i] = { ...months[i], photo }
    return { months }
  }),
  clearPhoto: (i) => set((s) => {
    const months = [...s.months]
    months[i] = { ...months[i], photo: null }
    return { months }
  }),
  applyTo: (from, targets) => set((s) => {
    const months = [...s.months]
    const src = { ...months[from] }
    targets.forEach((i) => { if (i !== from && i >= 0 && i < 12) months[i] = { ...src } })
    return { months }
  }),
  reset: () => set({ months: freshMonths(), templateId: 'warm', currentMonth: 0 }),
  applyPreset: (templateId, months, ratio) => set({ templateId, months: months.map((m) => ({ ...emptyMonth(), ...m })), currentMonth: 0, ...(ratio ? { ratio } : {}) }),
  hydrate: (data) => set((s) => ({
    templateId: data.templateId ?? s.templateId,
    weekStartsOn: data.weekStartsOn ?? s.weekStartsOn,
    showHolidays: data.showHolidays ?? s.showHolidays,
    ratio: data.ratio ?? s.ratio,
    // 只有用户亲手选过年份，才保留他的选择；否则跟随当前的 DEFAULT_CALENDAR_YEAR。
    calendarYear: data.yearPinned && typeof data.calendarYear === 'number' ? data.calendarYear : DEFAULT_CALENDAR_YEAR,
    yearPinned: data.yearPinned ?? false,
    months: data.months?.length === 12 ? data.months.map((m) => ({ ...emptyMonth(), ...m })) : s.months,
  })),
}))

export function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) useStore.getState().hydrate(JSON.parse(raw) as Persisted)
  } catch { /* ignore */ }
}

// 返回是否存成功：12 张照片的 data URL 很容易把 localStorage 撑满，
// 调用方（比如「把朋友的照片放进日历」）需要知道存不进去，好提醒用户先下载。
export function saveToStorage(): boolean {
  try {
    const s = useStore.getState()
    const data: Persisted = {
      templateId: s.templateId,
      weekStartsOn: s.weekStartsOn,
      showHolidays: s.showHolidays,
      ratio: s.ratio,
      calendarYear: s.calendarYear,
      yearPinned: s.yearPinned,
      months: s.months,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
