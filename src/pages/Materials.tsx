import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ArrowRight, Check, Sparkles } from 'lucide-react'
import { useLang } from '../lang'
import { t } from '../i18n'
import { useStore } from '../store'
import { stickers, backgrounds, templates, getTemplate } from '../data'
import { monthLabel } from '../lib/calendar'
import { CalendarPage } from '../components/CalendarPage'

const samplePhotos = [
  { file: 'family', en: 'Family time', zh: '家人时光' },
  { file: 'puppy', en: 'Our puppy', zh: '我们的小狗' },
  { file: 'cat', en: 'Lazy cat', zh: '慵懒的猫' },
  { file: 'flowers', en: 'Flowers', zh: '花开' },
  { file: 'garden', en: 'In the garden', zh: '花园里' },
  { file: 'beach', en: 'At the beach', zh: '海边' },
  { file: 'mountain', en: 'In the mountains', zh: '山间' },
  { file: 'sunset', en: 'Sunset', zh: '日落' },
  { file: 'travel', en: 'On the road', zh: '在路上' },
  { file: 'coffee', en: 'Coffee break', zh: '咖啡时间' },
  { file: 'candle', en: 'Cosy evening', zh: '温馨夜晚' },
  { file: 'snow', en: 'Winter', zh: '冬天' },
  { file: 'school', en: 'School', zh: '校园' },
  { file: 'books', en: 'Books', zh: '书本' },
  { file: 'office', en: 'Office', zh: '办公室' },
  { file: 'desk', en: 'Desk', zh: '书桌' },
  { file: 'home', en: 'Home', zh: '家' },
  { file: 'party', en: 'Celebration', zh: '聚会' },
]

export function Materials() {
  const lang = useLang()
  const tr = t(lang)
  const zh = lang === 'zh'
  const s = useStore()
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState('')

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 2000) }

  const current = s.months[s.currentMonth]
  const template = getTemplate(s.templateId)

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="max-w-2xl">
        <span className="eyebrow inline-flex items-center gap-2"><Sparkles size={14} /> {zh ? '素材库' : 'Material library'}</span>
        <h1 className="section-title mt-3">{zh ? '挑一张喜欢的，直接放进日历' : 'Pick something you love — drop it straight in'}</h1>
        <p className="mt-4 text-base leading-relaxed text-ink/60">
          {zh
            ? '点任意照片、贴纸或颜色，它会立刻出现在下面当前月份的日历里。全部免费，用完可以再换成你自己的照片。'
            : 'Click any photo, sticker or colour and it appears instantly on the calendar below for the current month. All free — swap in your own photos any time.'}
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="relative max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={zh ? '搜索照片…' : 'Search photos…'}
              className="w-full rounded-full border border-ink/15 bg-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-clay/50" />
          </div>

          <h2 className="mt-8 font-display text-xl font-semibold">{zh ? '照片素材' : 'Photo materials'}</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {samplePhotos.filter((p) => (zh ? p.zh : p.en).includes(query) || p.file.includes(query.toLowerCase())).map((p) => {
              const src = `/samples/${p.file}.jpg`
              const active = current.photo === src
              return (
                <button key={p.file} onClick={() => { s.setPhoto(s.currentMonth, src); flash(zh ? '已放进日历' : 'Added to calendar') }}
                  className={`card group relative overflow-hidden text-left transition-all hover:-translate-y-0.5 ${active ? 'ring-2 ring-clay' : ''}`}>
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <img src={src} alt={zh ? p.zh : p.en} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex items-center justify-between p-3">
                    <span className="text-xs font-semibold">{zh ? p.zh : p.en}</span>
                    {active && <Check size={15} className="text-clay" />}
                  </div>
                </button>
              )
            })}
          </div>

          <h2 className="mt-10 font-display text-xl font-semibold">{zh ? '贴纸' : 'Stickers'}</h2>
          <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-9">
            {stickers.map((st) => (
              <button key={st} onClick={() => { s.updateMonth(s.currentMonth, { sticker: st }); flash(zh ? '贴纸已添加' : 'Sticker added') }}
                className={`card flex aspect-square items-center justify-center text-2xl transition-transform hover:scale-105 ${current.sticker === st ? 'ring-2 ring-clay' : ''}`}>{st}</button>
            ))}
          </div>

          <h2 className="mt-10 font-display text-xl font-semibold">{zh ? '背景颜色' : 'Background colours'}</h2>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button onClick={() => { s.updateMonth(s.currentMonth, { bg: null }); flash(zh ? '已恢复默认' : 'Reset to default') }}
              className="rounded-full border border-ink/20 bg-white px-3 py-1.5 text-xs font-medium hover:border-clay/40">{zh ? '无' : 'None'}</button>
            {backgrounds.map((bg) => (
              <button key={bg} onClick={() => { s.updateMonth(s.currentMonth, { bg }); flash(zh ? '已应用背景' : 'Background applied') }}
                title={bg} className={`h-10 w-10 rounded-full border transition-transform hover:scale-110 ${current.bg === bg ? 'ring-2 ring-clay ring-offset-2' : 'border-ink/15'}`} style={{ background: bg }} />
            ))}
          </div>
          <p className="mt-2 text-xs text-ink/45">{zh ? '背景色只作用于当前月份，选「无」可恢复模板默认。' : 'Background applies to the current month only. Pick a template style to reset it.'}</p>

          <h2 className="mt-10 font-display text-xl font-semibold">{zh ? '样式' : 'Styles'}</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {templates.map((t) => (
              <button key={t.id} onClick={() => { s.setTemplate(t.id); flash(zh ? '样式已应用' : 'Style applied') }}
                className={`overflow-hidden rounded-xl border-2 text-left transition-all ${s.templateId === t.id ? 'border-clay' : 'border-transparent hover:border-ink/20'}`}>
                <div className="h-14 w-full" style={{ background: t.gradient }} />
                <div className="p-2 text-xs font-semibold">{zh ? t.nameZh : t.name}</div>
              </button>
            ))}
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-ink/50">{zh ? '当前月份' : 'Current month'}</div>
                <div className="font-display text-lg font-semibold">{monthLabel(s.currentMonth, lang)} {s.calendarYear}</div>
              </div>
              <select value={s.currentMonth} onChange={(e) => s.setCurrentMonth(Number(e.target.value))}
                className="rounded-full border border-ink/15 bg-white px-3 py-1.5 text-xs outline-none focus:border-clay/50">
                {Array.from({ length: 12 }, (_, i) => <option key={i} value={i}>{monthLabel(i, lang)}</option>)}
              </select>
            </div>
            <CalendarPage month={s.currentMonth} year={s.calendarYear} data={current} template={template} lang={lang}
              weekStartsOn={s.weekStartsOn} showHolidays={s.showHolidays} bgOverride={current.bg ?? undefined} ratio={s.ratio} />
            <Link to={zh ? '/zh/photo-calendar-maker/' : '/photo-calendar-maker/'} className="btn-primary mt-4 w-full py-2.5 text-sm">
              {tr.common.ctaSmall} <ArrowRight size={15} />
            </Link>
          </div>
        </aside>
      </div>

      {toast && <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white shadow-soft">{toast}</div>}
    </div>
  )
}
