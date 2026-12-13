import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays } from 'lucide-react'
import { getGuide, guides, type GuideSlug } from '../data'
import { t } from '../i18n'
import { useLang } from '../lang'

export function GuidePage({ slug }: { slug: GuideSlug }) {
  const lang = useLang()
  const tr = t(lang)
  const guide = getGuide(slug)!
  const c = lang === 'zh' ? guide.zh : guide.en
  const p = (x: string) => (lang === 'zh' ? `/zh${x}` : x)

  return (
    <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
      <Link to={p('/guides/how-to-make/')} className="inline-flex items-center gap-1 text-sm text-ink/55 hover:text-clay">
        <ArrowRight size={14} className="rotate-180" /> {tr.common.allGuides}
      </Link>
      <article className="mt-6">
        <span className="eyebrow">{lang === 'zh' ? '照片日历指南' : 'Photo calendar guide'}</span>
        <h1 className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{c.h1}</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink/65">{c.intro}</p>

        <div className="mt-8 flex flex-wrap items-center gap-4 rounded-2xl border border-clay/20 bg-clay/8 p-5">
          <CalendarDays size={24} className="text-clay" />
          <div className="flex-1">
            <div className="text-sm font-semibold">{lang === 'zh' ? '想直接开始做？' : 'Ready to make yours?'}</div>
            <div className="text-xs text-ink/60">{lang === 'zh' ? '编辑器就在上面，免费，无需注册。' : 'The free editor is one click away — no sign-up.'}</div>
          </div>
          <Link to={p('/photo-calendar-maker/')} className="btn-primary py-2 text-sm">{tr.common.ctaSmall} <ArrowRight size={15} /></Link>
        </div>

        <div className="mt-10 space-y-9">
          {c.sections.map((sec, i) => (
            <section key={i}>
              <h2 className="font-display text-2xl font-semibold sm:text-3xl">{sec.h}</h2>
              {sec.p.map((para, j) => <p key={j} className="mt-3 text-base leading-[1.8] text-ink/75">{para}</p>)}
            </section>
          ))}
        </div>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-semibold">{tr.common.faq}</h2>
          <div className="mt-4 divide-y divide-ink/10 rounded-3xl border border-ink/10 bg-white px-6">
            {c.faq.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">{item.q}<span className="text-clay transition-transform group-open:rotate-45">+</span></summary>
                <p className="mt-3 text-sm leading-relaxed text-ink/60">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-semibold">{lang === 'zh' ? '相关的页面' : 'Where to go next'}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              { to: '/printable-photo-calendar/', zh: '可打印版本：A4 直接下载', en: 'Printable version: A4, ready to print' },
              { to: '/templates/warm/', zh: '6 款模板怎么选', en: 'Six templates, compared' },
              { to: '/photo-calendar-maker/', zh: '直接打开编辑器', en: 'Open the free editor' },
            ].map((l) => (
              <Link key={l.to} to={p(l.to)} className="flex items-center justify-between rounded-2xl border border-clay/25 bg-clay/5 p-4 text-sm font-semibold text-clay hover:border-clay/50">
                {lang === 'zh' ? l.zh : l.en} <ArrowRight size={15} />
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-semibold">{tr.common.allGuides}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {guides.filter((g) => g.slug !== slug).map((g) => (
              <Link key={g.slug} to={p(g.path)} className="rounded-2xl border border-ink/10 bg-white p-4 text-sm font-medium hover:border-clay/40 hover:text-clay">
                {lang === 'zh' ? g.zh.h1 : g.en.h1}
              </Link>
            ))}
          </div>
        </section>
      </article>
    </div>
  )
}
