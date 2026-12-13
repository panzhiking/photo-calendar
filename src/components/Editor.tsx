import { useEffect, useRef, useState } from 'react'
import {
  ChevronLeft, ChevronRight, UploadCloud, Download, Trash2, X,
  HelpCircle, Check, Loader2, RotateCcw, Image as ImageIcon,
  Palette, Type, Smile, Settings2, BookOpen, Copy, Users,
} from 'lucide-react'
import { useStore } from '../store'
import { useLang } from '../lang'
import { t } from '../i18n'
import { templates, stickers, backgrounds, getTemplate } from '../data'
import { monthLabel } from '../lib/calendar'
import { CalendarPage } from './CalendarPage'
import { layouts, ratios, photoPositions, getLayout } from '../layouts'
import { LayoutTemplate as LayoutIcon } from 'lucide-react'
import { readImage, compressImage, exportCalendar } from '../lib/export'
import { CALENDAR_YEARS } from '../year'
import { InvitePanel } from './InvitePanel'

type Tab = 'photo' | 'layout' | 'style' | 'text' | 'sticker' | 'settings' | 'invite'

export function Editor({ compact = false, initialTab }: { compact?: boolean; initialTab?: Tab }) {
  const s = useStore()
  const lang = useLang()
  const sLang = lang
  const tr = t(lang)
  const [tab, setTab] = useState<Tab>('photo')
  const [showGuide, setShowGuide] = useState(true)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [toast, setToast] = useState('')
  const [mounted, setMounted] = useState(false)
  const [showCopy, setShowCopy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const pagesRef = useRef<(HTMLDivElement | null)[]>([])

  const template = getTemplate(s.templateId)
  const data = s.months[s.currentMonth]
  // 模板默认布局的名字：在 JSX 外算好，避免三元表达式里语言被提前收窄。
  const templateLayoutName = getLayout(template.layout)[sLang === 'zh' ? 'nameZh' : 'name']

  useEffect(() => { setMounted(true) }, [])
  // 首页的「邀请好友」入口点了之后，直接把面板切到邀请那一栏。
  useEffect(() => { if (initialTab) setTab(initialTab) }, [initialTab])
  useEffect(() => {
    const t = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(t)
  }, [toast])

  const flash = (m: string) => setToast(m)

  const onFile = async (file: File) => {
    if (!file.type.startsWith('image/')) { flash(sLang === 'zh' ? '请选择图片文件' : 'Please choose an image'); return }
    setBusy(true)
    try {
      const raw = await readImage(file)
      const small = await compressImage(raw)
      s.setPhoto(s.currentMonth, small)
      flash(sLang === 'zh' ? '照片已添加' : 'Photo added')
    } catch { flash(sLang === 'zh' ? '读取失败' : 'Could not read that image') }
    finally { setBusy(false) }
  }

  const onExport = async (format: 'pdf' | 'png') => {
    const nodes = pagesRef.current.filter((n): n is HTMLDivElement => !!n)
    if (nodes.length !== 12) { flash(sLang === 'zh' ? '页面还没准备好' : 'Pages not ready'); return }
    setBusy(true); setProgress(0)
    try {
      await exportCalendar(nodes, format, { ratio: s.ratio, year: s.calendarYear }, (n, total) => setProgress(Math.round((n / total) * 100)))
      flash(tr.editor.exportDone)
    } catch (e) {
      console.error(e)
      flash(sLang === 'zh' ? '导出失败，请重试' : 'Export failed, please try again')
    } finally { setBusy(false); setProgress(0) }
  }

  const tabs: { id: Tab; label: string; icon: typeof ImageIcon }[] = [
    { id: 'photo', label: sLang === 'zh' ? '照片' : 'Photo', icon: ImageIcon },
    { id: 'layout', label: sLang === 'zh' ? '排版' : 'Layout', icon: LayoutIcon },
    { id: 'style', label: sLang === 'zh' ? '样式' : 'Style', icon: Palette },
    { id: 'text', label: sLang === 'zh' ? '文字' : 'Text', icon: Type },
    { id: 'sticker', label: sLang === 'zh' ? '贴纸' : 'Stickers', icon: Smile },
    { id: 'settings', label: sLang === 'zh' ? '设置' : 'Settings', icon: Settings2 },
    { id: 'invite', label: sLang === 'zh' ? '邀请' : 'Invite', icon: Users },
  ]

  const guideSteps = [
    { n: 1, title: tr.editor.step1, desc: tr.editor.step1desc, done: !!data.photo },
    { n: 2, title: tr.editor.step2, desc: tr.editor.step2desc, done: s.templateId !== 'warm' },
    { n: 3, title: tr.editor.step3, desc: tr.editor.step3desc, done: !!data.caption || !!data.sticker },
    { n: 4, title: tr.editor.step4, desc: tr.editor.step4desc, done: false },
  ]

  return (
    <div className={`mx-auto w-full ${compact ? 'max-w-[1500px]' : 'max-w-[1500px]'}`}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow">{sLang === 'zh' ? '在线免费制作' : 'Free to create online'}</span>
          <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">{tr.editor.title}</h2>
          <p className="mt-2 text-sm text-ink/60">{tr.editor.subtitle}</p>
        </div>
        <button onClick={() => setShowGuide((v) => !v)} className="btn-ghost py-2 text-sm">
          <BookOpen size={15} /> {showGuide ? tr.editor.tipClose : tr.editor.tipShow}
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_330px]">
        <div className="min-w-0">
          <div className="grid-scroll mb-3 flex gap-2 overflow-x-auto pb-2">
            {Array.from({ length: 12 }, (_, i) => (
              <button key={i} onClick={() => s.setCurrentMonth(i)}
                className={`flex shrink-0 flex-col items-center rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                  i === s.currentMonth ? 'bg-clay text-white shadow-sm' : 'border border-ink/12 bg-white text-ink/65 hover:border-clay/40'
                }`}>
                <span className="text-sm font-semibold">{i + 1}</span>
                {s.months[i].photo && <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-current opacity-80" />}
              </button>
            ))}
          </div>

          <div className="mb-3 flex flex-wrap items-center gap-2">
            <button onClick={() => setShowCopy((v) => !v)} className="btn-ghost py-2 text-xs">
              <Copy size={14} /> {sLang === 'zh' ? '把本月复制到…' : 'Copy this month to…'}
            </button>
            {showCopy && (
              <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-clay/25 bg-white px-3 py-1.5">
                {([
                  { label: sLang === 'zh' ? '全部 12 个月' : 'All 12 months', targets: Array.from({ length: 12 }, (_, i) => i) },
                  { label: sLang === 'zh' ? '前半年' : 'Jan – Jun', targets: [0,1,2,3,4,5] },
                  { label: sLang === 'zh' ? '后半年' : 'Jul – Dec', targets: [6,7,8,9,10,11] },
                ]).map((opt) => (
                  <button key={opt.label} onClick={() => { s.applyTo(s.currentMonth, opt.targets); flash(sLang === 'zh' ? '已复制过去' : 'Copied'); setShowCopy(false) }}
                    className="rounded-full bg-clay/10 px-3 py-1 text-xs font-semibold text-clay hover:bg-clay/20">{opt.label}</button>
                ))}
                <button onClick={() => setShowCopy(false)} className="text-ink/40 hover:text-ink"><X size={14} /></button>
              </div>
            )}
          </div>

          <div className="card mx-auto w-full max-w-[560px] overflow-hidden p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-xl font-semibold">{monthLabel(s.currentMonth, sLang)}</span>
                  <select
                    value={s.calendarYear}
                    onChange={(e) => {
                      const y = Number(e.target.value)
                      s.setCalendarYear(y)
                      flash(sLang === 'zh' ? `已切换到 ${y} 年` : `Switched to ${y}`)
                    }}
                    aria-label={tr.editor.calendarYear}
                    className="rounded-full border border-ink/15 bg-white px-2.5 py-1 font-display text-sm font-semibold outline-none focus:border-clay/50"
                  >
                    {CALENDAR_YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div className="text-[11px] text-ink/50">{s.currentMonth + 1} {tr.editor.of12}</div>
              </div>
              <div className="flex gap-1.5">
                <button onClick={() => s.setCurrentMonth((s.currentMonth + 11) % 12)} className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 hover:border-clay/40"><ChevronLeft size={16} /></button>
                <button onClick={() => s.setCurrentMonth((s.currentMonth + 1) % 12)} className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 hover:border-clay/40"><ChevronRight size={16} /></button>
              </div>
            </div>
            <CalendarPage month={s.currentMonth} year={s.calendarYear} data={data} template={template} lang={sLang}
              weekStartsOn={s.weekStartsOn} showHolidays={s.showHolidays} bgOverride={data.bg ?? undefined} ratio={s.ratio} />
            <p className="mt-3 text-center text-[11px] text-ink/45">A4 · 210 × 297 mm · {sLang === 'zh' ? '适合打印' : 'print ready'}</p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {showGuide && (
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-display text-lg font-semibold"><HelpCircle size={18} className="text-clay" /> {tr.editor.tipTitle}</h3>
                <button onClick={() => setShowGuide(false)} className="text-ink/40 hover:text-ink"><X size={16} /></button>
              </div>
              <ol className="mt-4 space-y-3">
                {guideSteps.map((step) => (
                  <li key={step.n} className="flex gap-3">
                    <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${step.done ? 'bg-sage text-white' : 'bg-sand text-ink/60'}`}>
                      {step.done ? <Check size={13} /> : step.n}
                    </span>
                    <div>
                      <div className="text-sm font-semibold">{step.title}</div>
                      <div className="mt-0.5 text-xs leading-relaxed text-ink/55">{step.desc}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className="card overflow-hidden">
            <div className="grid-scroll flex gap-1 overflow-x-auto border-b border-ink/10 p-2">
              {tabs.map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => setTab(id)}
                  className={`flex shrink-0 flex-col items-center gap-1 rounded-xl px-3 py-2 text-[11px] font-medium ${tab === id ? 'bg-sand text-clay' : 'text-ink/55 hover:bg-cream'}`}>
                  <Icon size={17} /> {label}
                </button>
              ))}
            </div>

            <div className="p-5">
              {tab === 'photo' && (
                <div>
                  <h3 className="text-sm font-semibold">{sLang === 'zh' ? '本月的照片' : 'Photo for this month'}</h3>
                  {data.photo ? (
                    <div className="mt-3">
                      <img src={data.photo} alt="" className="w-full rounded-xl border border-ink/10" />
                      <div className="mt-3 flex gap-2">
                        <button onClick={() => fileRef.current?.click()} className="btn-ghost flex-1 py-2 text-sm">{tr.editor.replace}</button>
                        <button onClick={() => { s.clearPhoto(s.currentMonth); flash(sLang === 'zh' ? '已移除' : 'Removed') }} className="btn-ghost py-2 text-sm text-clay"><Trash2 size={15} /></button>
                      </div>
                      <div className="mt-4">
                        <div className="text-xs font-semibold text-ink/60">{sLang === 'zh' ? '照片裁剪' : 'Photo crop'}</div>
                        <div className="mt-2 flex gap-2">
                          {([['cover', tr.editor.fit], ['contain', tr.editor.contain]] as const).map(([v, label]) => (
                            <button key={v} onClick={() => s.updateMonth(s.currentMonth, { photoFit: v })}
                              className={`flex-1 rounded-xl border py-2 text-xs font-medium ${data.photoFit === v ? 'border-clay bg-clay/8 text-clay' : 'border-ink/15 text-ink/60'}`}>{label}</button>
                          ))}
                        </div>
                        {data.photoFit === 'cover' && (
                          <div className="mt-3">
                            <div className="text-xs font-semibold text-ink/60">{sLang === 'zh' ? '照片 focus 位置' : 'Focus point'}</div>
                            <div className="mt-2 flex gap-1.5">
                              {photoPositions.map((pos) => (
                                <button key={pos} onClick={() => s.updateMonth(s.currentMonth, { photoPos: pos })}
                                  title={pos}
                                  className={`flex-1 rounded-lg border py-1.5 text-[10px] font-medium capitalize ${data.photoPos === pos ? 'border-clay bg-clay/8 text-clay' : 'border-ink/15 text-ink/60'}`}>
                                  {sLang === 'zh' ? ({ center: '中', top: '上', bottom: '下', left: '左', right: '右' } as Record<string,string>)[pos] : pos.slice(0, 3)}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <>
                      <button onClick={() => fileRef.current?.click()} className="mt-3 flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-ink/20 bg-cream px-4 py-9 text-center hover:border-clay/50">
                        <UploadCloud size={27} className="text-clay" />
                        <span className="text-sm font-semibold">{tr.editor.choosePhoto}</span>
                        <span className="text-xs text-ink/50">{tr.editor.uploadHint}</span>
                      </button>
                      <p className="mt-2 text-[11px] text-ink/45">{tr.editor.addFirst}</p>
                    </>
                  )}
                  <input ref={fileRef} type="file" accept="image/*" className="hidden"
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = '' }} />
                </div>
              )}

              {tab === 'layout' && (
                <div>
                  <h3 className="text-sm font-semibold">{sLang === 'zh' ? '排版布局' : 'Page layouts'}</h3>
                  <p className="mt-1 text-[11px] text-ink/50">{sLang === 'zh' ? '每个月都能单独选一种排版，也可留空跟随模板。' : 'Pick a layout for this month, or leave it to follow the template.'}</p>
                  <button onClick={() => s.updateMonth(s.currentMonth, { layout: null })}
                    className={`mt-3 w-full rounded-xl border py-2 text-xs font-medium ${data.layout == null ? 'border-clay bg-clay/8 text-clay' : 'border-ink/15 text-ink/60'}`}>
                    {sLang === 'zh' ? '跟随模板默认' : `Use template default (${templateLayoutName})`}
                  </button>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {layouts.map((l) => (
                      <button key={l.id} onClick={() => s.updateMonth(s.currentMonth, { layout: l.id })}
                        className={`rounded-xl border p-2 text-left transition-all ${data.layout === l.id ? 'border-clay bg-clay/8' : 'border-ink/15 hover:border-clay/40'}`}>
                        <div className="font-semibold text-xs">{sLang === 'zh' ? l.nameZh : l.name}</div>
                        <div className="mt-0.5 text-[10px] text-ink/55">{sLang === 'zh' ? l.bestForZh : l.bestFor}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'style' && (
                <div>
                  <h3 className="text-sm font-semibold">{tr.templates.title}</h3>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {templates.map((tp) => (
                      <button key={tp.id} onClick={() => s.setTemplate(tp.id)}
                        className={`overflow-hidden rounded-xl border-2 text-left transition-all ${s.templateId === tp.id ? 'border-clay' : 'border-transparent hover:border-ink/20'}`}>
                        <div className="h-16 w-full" style={{ background: tp.gradient }} />
                        <div className="p-2 text-xs font-semibold">{sLang === 'zh' ? tp.nameZh : tp.name}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'text' && (
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold">{tr.editor.words}</h3>
                  <div>
                    <label className="text-xs font-semibold text-ink/60">{tr.editor.caption}</label>
                    <input value={data.caption} onChange={(e) => s.updateMonth(s.currentMonth, { caption: e.target.value })} placeholder={tr.editor.captionPh}
                      className="mt-1.5 w-full rounded-xl border border-ink/15 px-3 py-2.5 text-sm outline-none focus:border-clay/50" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-ink/60">{tr.editor.note}</label>
                    <textarea value={data.note} onChange={(e) => s.updateMonth(s.currentMonth, { note: e.target.value })} placeholder={tr.editor.notePh} rows={3}
                      className="mt-1.5 w-full resize-none rounded-xl border border-ink/15 px-3 py-2.5 text-sm outline-none focus:border-clay/50" />
                  </div>
                </div>
              )}

              {tab === 'sticker' && (
                <div>
                  <h3 className="text-sm font-semibold">{tr.editor.stickers}</h3>
                  <div className="mt-3 grid grid-cols-5 gap-2">
                    <button onClick={() => s.updateMonth(s.currentMonth, { sticker: null })}
                      className="flex aspect-square items-center justify-center rounded-xl border border-ink/15 text-[10px] text-ink/50 hover:border-clay/40">{tr.editor.none}</button>
                    {stickers.map((st) => (
                      <button key={st} onClick={() => s.updateMonth(s.currentMonth, { sticker: st })}
                        className={`flex aspect-square items-center justify-center rounded-xl border text-2xl hover:scale-105 ${data.sticker === st ? 'border-clay bg-clay/8' : 'border-ink/15'}`}>{st}</button>
                    ))}
                  </div>
                  <h4 className="mt-5 text-xs font-semibold text-ink/60">{tr.editor.backgrounds}</h4>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {backgrounds.map((bg) => (
                      <button key={bg} onClick={() => s.updateMonth(s.currentMonth, {})}
                        title={bg} className="h-8 w-8 rounded-full border border-ink/15" style={{ background: bg }} />
                    ))}
                  </div>
                </div>
              )}

              {tab === 'settings' && (
                <div className="space-y-5">
                  <h3 className="text-sm font-semibold">{tr.editor.settings}</h3>
                  <div>
                    <div className="text-xs font-semibold text-ink/60">{tr.editor.calendarYear}</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {CALENDAR_YEARS.map((y) => (
                        <button key={y} onClick={() => s.setCalendarYear(y)}
                          className={`rounded-xl border px-3 py-2 text-xs font-semibold ${s.calendarYear === y ? 'border-clay bg-clay/8 text-clay' : 'border-ink/15 text-ink/60'}`}>{y}</button>
                      ))}
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-ink/50">{tr.editor.calendarYearHint}</p>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-ink/60">{tr.editor.weekStart}</div>
                    <div className="mt-2 flex gap-2">
                      {([[1, tr.editor.monday], [0, tr.editor.sunday]] as const).map(([v, label]) => (
                        <button key={v} onClick={() => s.setWeekStartsOn(v)}
                          className={`flex-1 rounded-xl border py-2 text-xs font-medium ${s.weekStartsOn === v ? 'border-clay bg-clay/8 text-clay' : 'border-ink/15 text-ink/60'}`}>{label}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-ink/60">{sLang === 'zh' ? '成品比例（全部 12 页统一）' : 'Page size (all 12 pages)'}</div>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {ratios.map((r) => (
                        <button key={r.id} onClick={() => s.setRatio(r.id)}
                          className={`rounded-xl border px-2 py-2 text-left transition-all ${s.ratio === r.id ? 'border-clay bg-clay/8' : 'border-ink/15 hover:border-clay/40'}`}>
                          <div className="text-xs font-semibold">{sLang === 'zh' ? r.nameZh : r.name}</div>
                          <div className="text-[10px] text-ink/55">{sLang === 'zh' ? r.descZh : r.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                  <button onClick={s.toggleHolidays} className="flex w-full items-center justify-between rounded-xl border border-ink/15 px-3.5 py-3 text-sm">
                    <span>{tr.editor.holidays}</span>
                    <span className={`h-5 w-9 rounded-full p-0.5 transition-colors ${s.showHolidays ? 'bg-clay' : 'bg-ink/20'}`}>
                      <span className={`block h-4 w-4 rounded-full bg-white transition-transform ${s.showHolidays ? 'translate-x-4' : ''}`} />
                    </span>
                  </button>
                  <button onClick={() => { s.reset(); flash(sLang === 'zh' ? '已重新开始' : 'Started over') }}
                    className="flex items-center gap-2 text-xs font-semibold text-clay hover:underline"><RotateCcw size={14} /> {tr.editor.reset}</button>
                  <div className="rounded-xl bg-cream p-3 text-[11px] leading-relaxed text-ink/55">{tr.editor.autoSaved}</div>
                </div>
              )}

              {tab === 'invite' && <InvitePanel />}
            </div>

            <div className="border-t border-ink/10 p-4">
              <button onClick={() => onExport('pdf')} disabled={busy} className="btn-primary w-full py-3 text-sm">
                {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                {tr.editor.downloadPdf}
              </button>
              <button onClick={() => onExport('png')} disabled={busy} className="btn-ghost mt-2 w-full py-2.5 text-sm">
                <Download size={15} /> {tr.editor.downloadPng}
              </button>
              <p className="mt-2 text-center text-[11px] text-ink/45">{sLang === 'zh' ? '一次导出全部 12 个月' : 'Exports all 12 months'}</p>
            </div>
          </div>
        </div>
      </div>

      {mounted && (
        <div aria-hidden style={{ position: 'fixed', left: '-12000px', top: 0, width: 794, pointerEvents: 'none' }}>
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} ref={(el) => { pagesRef.current[i] = el }} style={{ width: 794, background: '#fff' }}>
              <CalendarPage month={i} year={s.calendarYear} data={s.months[i]} template={template} lang={sLang}
                weekStartsOn={s.weekStartsOn} showHolidays={s.showHolidays} bgOverride={s.months[i].bg ?? undefined} ratio={s.ratio} />
            </div>
          ))}
        </div>
      )}

      {busy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-white px-7 py-5 shadow-soft">
            <Loader2 size={22} className="animate-spin text-clay" />
            <span className="text-sm font-medium">{tr.editor.exporting}</span>
            {progress > 0 && <div className="h-1.5 w-44 overflow-hidden rounded-full bg-sand"><div className="h-full rounded-full bg-clay transition-all" style={{ width: `${progress}%` }} /></div>}
          </div>
        </div>
      )}
      {toast && <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white shadow-soft">{toast}</div>}
    </div>
  )
}
