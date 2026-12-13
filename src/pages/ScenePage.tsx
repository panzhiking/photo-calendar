import { Link } from 'react-router-dom'
import { ArrowRight, Check, Sparkles } from 'lucide-react'
import { useLang } from '../lang'
import { SITE_YEAR } from '../year'
import { Gallery } from '../components/Gallery'

type Scene = 'school' | 'office' | 'home'

const copy: Record<Scene, { en: { h1: string; desc: string; points: string[] }; zh: { h1: string; desc: string; points: string[] } }> = {
  school: {
    en: {
      h1: `School Photo Calendar ${SITE_YEAR}`,
      desc: `Make a school-year calendar for ${SITE_YEAR} with your favourite moments — first day, classmates, projects and all the little milestones in between. Free, printable, no sign-up.`,
      points: ['One page per month for the whole school year', 'Add captions like "first day" or "exam week"', 'Print on A4 or share as a PDF'],
    },
    zh: {
      h1: `${SITE_YEAR} 学年照片日历`,
      desc: `用最喜欢的瞬间做一本 ${SITE_YEAR} 学年日历——开学第一天、同学、课业，还有中间所有值得记住的小事。免费、可打印、无需注册。`,
      points: ['整个学年每月一页', '可以写「开学第一天」「考试周」这样的标题', 'A4 打印或分享 PDF'],
    },
  },
  office: {
    en: {
      h1: `Office Photo Calendar ${SITE_YEAR}`,
      desc: `A clean, professional ${SITE_YEAR} desk calendar for the office. Add team photos, mark milestones, and keep the year in view. Free to make and print.`,
      points: ['Professional layouts made for a work desk', 'Mark meetings, launches and milestones', 'Download a print-ready A4 calendar'],
    },
    zh: {
      h1: `${SITE_YEAR} 办公室台历`,
      desc: `简洁专业的 ${SITE_YEAR} 办公桌台历。放团队合影、标记里程碑，让一整年一目了然。免费制作、免费打印。`,
      points: ['适合办公桌的专业排版', '标记会议、上线和里程碑', '下载可直接打印的 A4 日历'],
    },
  },
  home: {
    en: {
      h1: `Home Photo Calendar ${SITE_YEAR}`,
      desc: `Turn everyday home moments into a warm ${SITE_YEAR} photo calendar. Family, pets, quiet mornings — all in one place. Free, private, printable.`,
      points: ['Cosy designs for family and home photos', 'Add pets, kids and everyday moments', 'Print at home or download high-res PNGs'],
    },
    zh: {
      h1: `${SITE_YEAR} 居家照片日历`,
      desc: `把居家的日常变成温暖的 ${SITE_YEAR} 照片日历。家人、宠物、安静的早晨——都收进一本日历里。免费、私密、可打印。`,
      points: ['适合家人与居家照片的温暖设计', '放宠物、孩子和日常瞬间', '在家打印或下载高清 PNG'],
    },
  },
}

export function ScenePage({ scene }: { scene: Scene }) {
  const lang = useLang()
  const c = copy[scene][lang]
  const p = (x: string) => (lang === 'zh' ? `/zh${x}` : x)
  return (
    <>
      <section className="bg-gradient-to-b from-sand/60 to-cream py-14 sm:py-16">
        <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
          <span className="eyebrow inline-flex items-center gap-2 rounded-full bg-clay/10 px-4 py-1.5"><Sparkles size={13} /> {lang === 'zh' ? '免费在线制作' : 'Free online maker'}</span>
          <h1 className="mt-5 font-display text-4xl font-semibold leading-tight sm:text-5xl">{c.h1}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink/65">{c.desc}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to={p('/photo-calendar-maker/')} className="btn-primary px-6 py-3">{lang === 'zh' ? '开始免费制作' : 'Start for free'} <ArrowRight size={16} /></Link>
            <Link to={p('/guides/how-to-make/')} className="btn-ghost px-6 py-3">{lang === 'zh' ? '看看怎么做' : 'How it works'}</Link>
          </div>
          <ul className="mx-auto mt-8 flex max-w-xl flex-col gap-2 text-left text-sm text-ink/70">
            {c.points.map((pt) => <li key={pt} className="flex items-center gap-2"><Check size={16} className="text-sage" /> {pt}</li>)}
          </ul>
        </div>
      </section>
      <Gallery lang={lang} />
    </>
  )
}
