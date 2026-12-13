import { forwardRef } from 'react'
import type React from 'react'
import type { Lang } from '../i18n'
import type { Template } from '../data'
import type { MonthData } from '../store'
import type { Layout, RatioId } from '../layouts'
import { getRatio } from '../layouts'
import { monthCells, weekdayOrder, monthLabel, holidayLabel } from '../lib/calendar'

interface Props {
  month: number
  // 这本日历是哪一年的——由用户选中，必须显式传入，没有默认值。
  year: number
  data: MonthData
  template: Template
  lang: Lang
  weekStartsOn: 0 | 1
  showHolidays: boolean
  bgOverride?: string
  layout?: Layout
  ratio?: RatioId
}

export const CalendarPage = forwardRef<HTMLDivElement, Props>(
  ({ month, year, data, template, lang, weekStartsOn, showHolidays, bgOverride, layout, ratio = 'a4-portrait' }, ref) => {
    const cells = monthCells(month, weekStartsOn, showHolidays, year)
    const weekOrder = weekdayOrder(weekStartsOn, lang)
    const serif = template.serif
    const activeLayout: Layout = layout ?? data.layout ?? template.layout
    const ratioInfo = getRatio(ratio)

    const photoStyle: React.CSSProperties = {
      objectPosition: data.photoPos || 'center',
    }
    const photoBox = (cls: string) => data.photo
      ? <img src={data.photo} alt="" style={photoStyle} className={`${cls} ${data.photoFit === 'cover' ? 'object-cover' : 'object-contain'}`} />
      : <div className={`${cls} flex flex-col items-center justify-center gap-2`} style={{ background: template.gradient }}>
          <span className="text-4xl opacity-70">📷</span>
          <span className="text-[10px] font-semibold opacity-60">{lang === 'zh' ? '在这里放照片' : 'Your photo here'}</span>
        </div>

    const calendar = (variant: 'full' | 'compact' | 'tiny' = 'full') => {
      const sz = variant === 'full' ? 'text-[22px]' : variant === 'compact' ? 'text-base' : 'text-sm'
      const cell = variant === 'full' ? 20 : variant === 'compact' ? 17 : 15
      const font = variant === 'full' ? 10 : variant === 'compact' ? 9 : 8
      return (
        <div style={{ color: template.text }}>
          <div className="flex items-baseline justify-between border-b pb-1.5 mb-2" style={{ borderColor: `${template.accent}55` }}>
            <span className={`${sz} font-semibold leading-none`} style={{ fontFamily: serif ? 'Georgia, serif' : 'inherit' }}>
              {monthLabel(month, lang)}
            </span>
            <span className="text-[10px] font-medium tracking-widest" style={{ color: template.muted }}>{year}</span>
          </div>
          <div className="grid grid-cols-7 text-center">
            {weekOrder.map((w, i) => (
              <div key={i} className="text-[8px] font-bold uppercase pb-1" style={{ color: template.muted }}>{w}</div>
            ))}
            {cells.map((c, i) => {
              if (c.day === null) return <div key={i} />
              return (
                <div key={i} className="flex flex-col items-center justify-start py-[3px]" title={c.holiday ? holidayLabel(c.holiday, lang) : undefined}>
                  <span className="flex items-center justify-center rounded-full font-medium leading-none"
                    style={{ width: cell, height: cell, fontSize: font, color: template.text }}>
                    {c.day}
                  </span>
                  <span className="text-[9px] leading-none -mt-0.5" style={{ minHeight: 10 }}>{c.holiday?.emoji ?? ''}</span>
                </div>
              )
            })}
          </div>
        </div>
      )
    }

    const caption = (align: 'left' | 'right' = 'left') => (
      <div className={`mt-auto pt-2 ${align === 'right' ? 'text-right' : ''}`}>
        {data.caption && <div className="font-display text-lg leading-tight" style={{ color: template.accent }}>{data.caption}</div>}
        {data.note && <div className="text-[10px] mt-0.5 leading-snug" style={{ color: template.muted }}>{data.note}</div>}
      </div>
    )

    const border = <div className="absolute inset-3 border pointer-events-none" style={{ borderColor: `${template.accent}33` }} />
    const sticker = data.sticker
      ? <div className="absolute bottom-5 right-6 text-3xl" style={{ transform: 'rotate(-8deg)' }}>{data.sticker}</div>
      : null

    let content: React.ReactNode

    switch (activeLayout) {
      case 'photo-top':
        content = <>
          <div className="relative h-full p-6 flex flex-col">
            <div className="h-[52%] w-full overflow-hidden rounded-sm">{photoBox('w-full h-full')}</div>
            <div className="mt-4 flex-1 flex flex-col">{calendar()}{caption()}</div>
          </div>
        </>
        break
      case 'photo-bottom':
        content = <>
          <div className="relative h-full p-6 flex flex-col">
            <div className="flex-1 flex flex-col">{calendar('full')}</div>
            <div className="h-[42%] w-full overflow-hidden rounded-sm mt-3">{photoBox('w-full h-full')}</div>
            {caption()}
          </div>
        </>
        break
      case 'photo-left':
        content = <>
          <div className="relative h-full p-6 flex flex-col">
            <div className="flex-1 flex gap-4 min-h-0">
              <div className="w-[46%] h-full overflow-hidden rounded-sm">{photoBox('w-full h-full')}</div>
              <div className="flex-1 flex flex-col">{calendar('compact')}{caption()}</div>
            </div>
          </div>
        </>
        break
      case 'photo-right':
        content = <>
          <div className="relative h-full p-6 flex flex-col">
            <div className="flex-1 flex gap-4 min-h-0">
              <div className="flex-1 flex flex-col">{calendar('compact')}{caption('right')}</div>
              <div className="w-[46%] h-full overflow-hidden rounded-sm">{photoBox('w-full h-full')}</div>
            </div>
          </div>
        </>
        break
      case 'photo-bg':
        content = <>
          <div className="relative h-full w-full overflow-hidden">
            {photoBox('absolute inset-0 w-full h-full')}
            <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${template.bg}f2, ${template.bg}88)` }} />
            <div className="relative h-full p-7 flex flex-col">{calendar()}{caption()}</div>
          </div>
        </>
        break
      case 'photo-hero':
        content = <>
          <div className="relative h-full p-5 flex flex-col">
            <div className="h-[66%] w-full overflow-hidden rounded-sm">{photoBox('w-full h-full')}</div>
            <div className="mt-3 flex-1 flex flex-col">
              <div className="flex items-baseline justify-between border-b pb-1" style={{ borderColor: `${template.accent}55` }}>
                <span className="text-lg font-semibold" style={{ fontFamily: serif ? 'Georgia, serif' : 'inherit' }}>{monthLabel(month, lang)} {year}</span>
              </div>
              <div className="grid grid-cols-7 text-center mt-1">
                {weekOrder.map((w, i) => <div key={i} className="text-[7px] font-bold uppercase" style={{ color: template.muted }}>{w.slice(0,1)}</div>)}
                {cells.map((c, i) => c.day === null ? <div key={i} /> : (
                  <div key={i} className="text-[8px] leading-[14px]">{c.day}</div>
                ))}
              </div>
              {caption()}
            </div>
          </div>
        </>
        break
      case 'calendar-hero':
        content = <>
          <div className="relative h-full p-6 flex flex-col">
            <div className="flex-1 flex flex-col justify-center">{calendar()}</div>
            <div className="h-[24%] w-full overflow-hidden rounded-sm mt-3">{photoBox('w-full h-full')}</div>
            {caption()}
          </div>
        </>
        break
      case 'split':
        content = <>
          <div className="relative h-full p-6 flex flex-col">
            <div className="h-[50%] w-full overflow-hidden rounded-sm">{photoBox('w-full h-full')}</div>
            <div className="h-[50%] w-full flex flex-col pt-3">{calendar('compact')}{caption()}</div>
          </div>
        </>
        break
      case 'framed':
        content = <>
          <div className="relative h-full p-7 flex flex-col">
            <div className="flex-1 flex items-center justify-center bg-white/40 p-4">
              <div className="w-full h-full border-8 border-white shadow-card overflow-hidden">{photoBox('w-full h-full')}</div>
            </div>
            <div className="mt-4">{calendar('compact')}{caption()}</div>
          </div>
        </>
        break
      case 'minimal':
        content = <>
          <div className="relative h-full p-6 flex flex-col overflow-hidden">
            <div className="absolute -top-2 right-2 text-[90px] font-display font-semibold leading-none opacity-[0.08]" style={{ color: template.accent }}>
              {String(month + 1).padStart(2, '0')}
            </div>
            <div className="relative flex items-start justify-between">
              <div>
                <div className="font-display text-2xl font-semibold">{monthLabel(month, lang)}</div>
                <div className="text-[10px] tracking-widest" style={{ color: template.muted }}>{year}</div>
              </div>
              <div className="w-[26%] aspect-square overflow-hidden rounded-sm">{photoBox('w-full h-full')}</div>
            </div>
            <div className="mt-4 flex-1">{calendar('tiny')}</div>
            {caption()}
          </div>
        </>
        break
      default:
        // 兜底：万一将来加了新 layout 却忘了写分支，也绝不渲染空白页。
        content = <>
          <div className="relative h-full p-6 flex flex-col">
            <div className="h-[52%] w-full overflow-hidden rounded-sm">{photoBox('w-full h-full')}</div>
            <div className="mt-4 flex-1 flex flex-col">{calendar()}{caption()}</div>
          </div>
        </>
    }

    return (
      <div ref={ref} className="calendar-page relative w-full overflow-hidden shadow-card"
        style={{ color: template.text, background: bgOverride ?? template.bg, aspectRatio: ratioInfo.aspect }}>
        {border}
        {content}
        {sticker}
      </div>
    )
  }
)
CalendarPage.displayName = 'CalendarPage'
