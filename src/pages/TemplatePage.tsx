import { Link } from 'react-router-dom'
import { ArrowRight, Check, Sparkles, HelpCircle } from 'lucide-react'
import { useLang } from '../lang'
import { templates, getTemplate } from '../data'
import { getStory } from '../templateContent'
import { CalendarPage } from '../components/CalendarPage'
import { useStore } from '../store'
import type { MonthData } from '../store'
import { SITE_YEAR } from '../year'

export function TemplatePage({ id }: { id: string }) {
  const lang = useLang()
  const zh = lang === 'zh'
  const tpl = getTemplate(id)
  const story = getStory(tpl.id)
  const c = zh ? story.zh : story.en
  const p = (x: string) => (zh ? `/zh${x}` : x)
  const name = zh ? tpl.nameZh : tpl.name
  // 样张跟用户在编辑器里选中的年份走（和首页、成品画廊一致），不读常量。
  // 预渲染时用户还没选，等于默认年份，所以构建产物不变。
  const year = useStore((s) => s.calendarYear)
  const use = () => {
    useStore.getState().setTemplate(tpl.id)
    window.location.href = p('/photo-calendar-maker/')
  }

  const sample: MonthData = {
    photo: story.samplePhoto, caption: zh ? '这一年，刚刚好' : 'A year to remember',
    note: '', sticker: '🌸', photoFit: 'cover', photoPos: 'center', bg: null, layout: null,
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="max-w-3xl">
        <span className="eyebrow inline-flex items-center gap-2"><Sparkles size={14} /> {zh ? '照片日历模板' : 'Photo calendar template'}</span>
        <h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">
          {zh ? `${name} · ${SITE_YEAR} 照片日历模板` : `${name} Photo Calendar Template for ${SITE_YEAR}`}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink/70">{c.lead}</p>
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink/70">
          <li className="flex items-center gap-2"><Check size={16} className="text-sage" /> {zh ? '12 个月统一排版' : 'Consistent layout for all 12 months'}</li>
          <li className="flex items-center gap-2"><Check size={16} className="text-sage" /> {zh ? '照片、标题、贴纸都能改' : 'Photos, captions and stickers are editable'}</li>
          <li className="flex items-center gap-2"><Check size={16} className="text-sage" /> {zh ? '免费，无水印' : 'Free, no watermark'}</li>
        </ul>
        <button onClick={use} className="btn-primary mt-7 px-6 py-3">
          {zh ? '用这个模板做日历' : `Use this ${SITE_YEAR} template`} <ArrowRight size={16} />
        </button>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[340px_1fr]">
        <div>
          <div className="mx-auto w-full max-w-[340px] overflow-hidden rounded-2xl shadow-soft">
            <CalendarPage month={0} year={year} data={sample} template={tpl} lang={lang} weekStartsOn={1} showHolidays={true} />
          </div>
          <p className="mt-3 text-center text-xs text-ink/50">
            {zh ? `「${name}」模板真实样张 · ${year} 年 1 月` : `Real sample of the ${name} template · January ${year}`}
          </p>
          <img src={story.samplePhoto} alt={zh ? `${name} 模板示例照片` : `${name} template sample photo`} className="mt-4 h-32 w-full rounded-xl object-cover" loading="lazy" />
        </div>

        <div>
          {c.sections.map((sec) => (
            <section key={sec.h} className="mb-7">
              <h2 className="font-display text-2xl font-semibold">{sec.h}</h2>
              <p className="mt-2 leading-[1.8] text-ink/70">{sec.p}</p>
            </section>
          ))}

          <section className="mt-9">
            <h2 className="flex items-center gap-2 font-display text-2xl font-semibold"><HelpCircle size={20} className="text-clay" /> {zh ? '常见问题' : 'Frequently asked questions'}</h2>
            <div className="mt-4 divide-y divide-ink/10 rounded-3xl border border-ink/10 bg-white px-6">
              {c.faq.map((item) => (
                <details key={item.q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">{item.q}<span className="text-clay transition-transform group-open:rotate-45">+</span></summary>
                  <p className="mt-2 text-sm leading-relaxed text-ink/60">{item.a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="mt-10">
            <h2 className="font-display text-xl font-semibold">{zh ? '其他模板' : 'Other templates'}</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {templates.filter((x) => x.id !== tpl.id).map((tp) => (
                <Link key={tp.id} to={p(`/templates/${tp.id}/`)} className="overflow-hidden rounded-xl border border-ink/10 transition-colors hover:border-clay/50">
                  <div className="h-14 w-full" style={{ background: tp.gradient }} />
                  <div className="p-2 text-xs font-semibold">{zh ? tp.nameZh : tp.name}</div>
                </Link>
              ))}
            </div>
            <Link to={p('/photo-calendar-maker/')} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-clay">
              {zh ? '直接打开免费编辑器' : 'Open the free editor'} <ArrowRight size={15} />
            </Link>
          </section>
        </div>
      </div>
    </div>
  )
}
