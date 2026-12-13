import { Link } from 'react-router-dom'
import { useState } from 'react'
import { ArrowRight, ShieldCheck, Sparkles, Download, Users } from 'lucide-react'
import { Editor } from '../components/Editor'
import { SITE_YEAR } from '../year'
import { guides, templates } from '../data'
import { t } from '../i18n'
import { useLang } from '../lang'
import { CalendarPage } from '../components/CalendarPage'
import { Gallery } from '../components/Gallery'

export function Home() {
  const lang = useLang()
  const tr = t(lang)
  const p = (x: string) => (lang === 'zh' ? `/zh${x}` : x)
  // 首页样张是营销素材，年份固定跟 SITE_YEAR（与 H1 一致）；
  // 下面编辑器的年份是用户自己选的，两者互不影响。
  const year = SITE_YEAR
  const sample = { photo: null, caption: lang === 'zh' ? '值得记住的一年' : 'A year to remember', note: '', sticker: '🌸', photoFit: 'cover' as const, photoPos: 'center', bg: null, layout: null }
  const [editorTab, setEditorTab] = useState<'invite' | undefined>(undefined)

  const openInvite = () => {
    setEditorTab('invite')
    document.getElementById('editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-sand/70 to-cream">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <span className="eyebrow inline-flex items-center gap-2 rounded-full bg-clay/10 px-4 py-1.5"><Sparkles size={13} /> {tr.hero.eyebrow}</span>
            <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              {lang === 'zh'
                ? <><span className="text-clay">{SITE_YEAR}</span> 照片日历</>
                : <>Photo Calendar <span className="text-clay">{SITE_YEAR}</span></>}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink/65 sm:text-lg">{tr.hero.subtitle}</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-ink/55">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck size={15} className="text-sage" /> {tr.hero.trusted}</span>
            </div>
          </div>
        </div>
        <div id="editor" className="mx-auto max-w-[1500px] px-3 pb-10 sm:px-6">
          <Editor initialTab={editorTab} />
        </div>
      </section>

      <Gallery lang={lang} />

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="card flex flex-col items-start gap-6 p-7 sm:flex-row sm:items-center sm:p-9">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sand text-clay"><Users size={22} /></span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-2xl font-semibold">
              {lang === 'zh' ? '一个人凑不齐 12 张？让朋友来填' : 'Short of 12 photos? Let your friends fill the rest'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/60">
              {lang === 'zh'
                ? '生成一个邀请链接发给朋友，每个人挑一个月份传一张照片。收到的照片在编辑器里一键放进日历，12 个月就凑齐了。'
                : 'Create an invite link and send it to your friends. Each person picks a month and adds one photo. You drop what arrives straight into the calendar — all twelve months filled.'}
            </p>
          </div>
          <button onClick={openInvite} className="btn-primary shrink-0 px-5 py-3 text-sm">
            {lang === 'zh' ? '创建邀请链接' : 'Create an invite link'}
          </button>
        </div>
      </section>

      <section className="border-y border-ink/8 bg-white/50 py-14">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-8 sm:grid-cols-3">
            {[
              { icon: Sparkles, h: lang === 'zh' ? '简单三步' : 'Simple three steps', d: lang === 'zh' ? '上传照片、选样式、下载。不需要任何设计经验。' : 'Upload photos, pick a style, download. No design skills needed.' },
              { icon: ShieldCheck, h: lang === 'zh' ? '自己做时完全私密' : 'Private when you make it', d: lang === 'zh' ? '自己制作时，所有处理都在你的浏览器里完成，照片不会上传。' : 'When you make it yourself, everything happens in your browser and photos are never uploaded.' },
              { icon: Download, h: lang === 'zh' ? '可直接打印' : 'Ready to print', d: lang === 'zh' ? '下载 12 页 A4 PDF，或单月高清 PNG，在家或打印店都能印。' : 'Get a 12-page A4 PDF or single PNGs, ready for home or shop printing.' },
            ].map(({ icon: Icon, h, d }) => (
              <div key={h}>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sand text-clay"><Icon size={21} /></span>
                <h3 className="mt-4 font-display text-xl font-semibold">{h}</h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink/60">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">{lang === 'zh' ? '模板' : 'Templates'}</span>
            <h2 className="section-title mt-3">{lang === 'zh' ? '挑一个喜欢的样式' : 'Find a style you love'}</h2>
          </div>
          <Link to={p('/photo-calendar-maker/')} className="inline-flex items-center gap-1 text-sm font-semibold text-clay hover:gap-2">{tr.common.ctaSmall} <ArrowRight size={16} /></Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {templates.slice(0, 3).map((t) => (
            <Link key={t.id} to={p(`/templates/${t.id}/`)} className="card group overflow-hidden transition-transform hover:-translate-y-1">
              <div className="p-5 pb-3"><div className="mx-auto w-[70%] overflow-hidden rounded-lg shadow-card"><CalendarPage month={0} year={year} data={sample} template={t} lang={lang} weekStartsOn={1} showHolidays={true} /></div></div>
              <div className="border-t border-ink/8 p-5">
                <h3 className="font-display text-lg font-semibold group-hover:text-clay">{lang === 'zh' ? t.nameZh : t.name}</h3>
                <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-clay">{lang === 'zh' ? '查看模板' : 'View template'} <ArrowRight size={14} /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-ink/8 bg-white/50 py-14">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <span className="eyebrow">{lang === 'zh' ? '适用场景' : 'Made for every part of life'}</span>
          <h2 className="section-title mt-3">{lang === 'zh' ? '不管用在哪里，都有一款合适' : 'A calendar for every part of your year'}</h2>
          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            {([
              { to: '/school-photo-calendar/', img: '/samples/school.jpg', en: 'For school', zh: '学校学年', dEn: 'First days, classmates and every milestone.', dZh: '开学、同学和每一个成长节点。' },
              { to: '/office-photo-calendar/', img: '/samples/office.jpg', en: 'For the office', zh: '公司办公', dEn: 'Team photos, goals and a clean desk look.', dZh: '团队合影、目标，简洁的办公风格。' },
              { to: '/home-photo-calendar/', img: '/samples/home.jpg', en: 'For home', zh: '居家生活', dEn: 'Family, pets and quiet everyday moments.', dZh: '家人、宠物与安静的日常。' },
            ]).map((s) => (
              <Link key={s.to} to={p(s.to)} className="card group overflow-hidden transition-transform hover:-translate-y-1">
                <div className="h-36 overflow-hidden"><img src={s.img} alt="" className="h-full w-full object-cover transition-transform group-hover:scale-105" /></div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-semibold">{lang === 'zh' ? s.zh : s.en}</h3>
                  <p className="mt-1 text-sm text-ink/60">{lang === 'zh' ? s.dZh : s.dEn}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-clay">{lang === 'zh' ? '了解更多' : 'Explore'} <ArrowRight size={15} /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <span className="eyebrow">{tr.common.allGuides}</span>
        <h2 className="section-title mt-3">{lang === 'zh' ? '关于照片日历的完整教程' : 'Everything about photo calendars'}</h2>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((g) => {
            const c = lang === 'zh' ? g.zh : g.en
            return (
              <Link key={g.slug} to={p(g.path)} className="card group p-6 transition-transform hover:-translate-y-1">
                <h3 className="font-display text-lg font-semibold leading-snug group-hover:text-clay">{c.h1}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-ink/60">{c.description}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-clay">{tr.common.readMore} <ArrowRight size={15} /></span>
              </Link>
            )
          })}
        </div>
      </section>
    </>
  )
}
