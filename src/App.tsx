import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { Header, Footer } from './components/Chrome'
import { Home } from './pages/Home'
import { ToolPage } from './pages/ToolPage'
import { GuidePage } from './pages/GuidePage'
import { Materials } from './pages/Materials'
import { ScenePage } from './pages/ScenePage'
import { TemplatePage } from './pages/TemplatePage'
import { InvitePage } from './pages/InvitePage'

import { guides, getGuide } from './data'
import { SITE } from '../site.config'
import { SITE_YEAR } from './year'
import { useStore, loadFromStorage, saveToStorage } from './store'
import { LangContext } from './lang'
import type { Lang } from './i18n'

export interface RouteMeta {
  path: string
  lang: Lang
  title: string
  desc: string
  /** 动态页面（要靠链接里的邀请码才有内容）不该被搜索引擎收录。 */
  noindex?: boolean
}

export const routes: RouteMeta[] = [
  { path: `/`, lang: `en` as Lang, title: `Photo Calendar ${SITE_YEAR} — Free Custom Photo Calendar`, desc: `Create your ${SITE_YEAR} photo calendar online for free. Upload 12 photos, pick a custom design and download a print-ready PDF or PNG. No sign-up to make and download.` },
  { path: `/photo-calendar-maker/`, lang: `en` as Lang, title: `Photo Calendar Maker — Make a Calendar with Photos Free`, desc: `A free photo calendar maker. Add your pictures, write captions and download a print-ready PDF or PNG. No account, no watermark.` },
  { path: `/printable-photo-calendar/`, lang: `en` as Lang, title: `Printable Photo Calendar ${SITE_YEAR} — Free A4 Pages to Print`, desc: `Download a printable ${SITE_YEAR} photo calendar. A4 portrait pages, the four print settings that keep margins right, twelve months, free, no watermark.` },
  { path: `/materials/`, lang: `en` as Lang, title: `Photo Calendar Materials — Photos, Stickers & Backgrounds`, desc: `Browse free photo calendar materials: beautiful photos, stickers and backgrounds. Click to add them to your ${SITE_YEAR} calendar instantly.` },

  { path: `/school-photo-calendar/`, lang: `en` as Lang, title: `School Photo Calendar ${SITE_YEAR} — Free Printable Maker`, desc: `Make a school photo calendar for ${SITE_YEAR}. Free, printable, no sign-up. First day, classmates and milestones in one calendar.` },
  { path: `/office-photo-calendar/`, lang: `en` as Lang, title: `Office Photo Calendar ${SITE_YEAR} — Free Desk Calendar Maker`, desc: `Create a professional office desk calendar for ${SITE_YEAR} with team photos and milestones. Free and printable.` },
  { path: `/home-photo-calendar/`, lang: `en` as Lang, title: `Home Photo Calendar ${SITE_YEAR} — Free Family Calendar Maker`, desc: `Turn family and home moments into a warm ${SITE_YEAR} photo calendar. Free, private and printable.` },
  { path: `/templates/warm/`, lang: `en` as Lang, title: `Warm Home Photo Calendar Template — Free & Printable`, desc: `Warm Home photo calendar template. Free printable ${SITE_YEAR} design with custom photos and captions.` },
  { path: `/templates/clean/`, lang: `en` as Lang, title: `Clean White Photo Calendar Template — Free & Printable`, desc: `Clean White photo calendar template. Free printable ${SITE_YEAR} design with custom photos and captions.` },
  { path: `/templates/garden/`, lang: `en` as Lang, title: `Garden Photo Calendar Template — Free & Printable`, desc: `Garden photo calendar template. Free printable ${SITE_YEAR} design with custom photos and captions.` },
  { path: `/templates/blush/`, lang: `en` as Lang, title: `Soft Blush Photo Calendar Template — Free & Printable`, desc: `Soft Blush photo calendar template. Free printable ${SITE_YEAR} design with custom photos and captions.` },
  { path: `/templates/vintage/`, lang: `en` as Lang, title: `Vintage Paper Photo Calendar Template — Free & Printable`, desc: `Vintage Paper photo calendar template. Free printable ${SITE_YEAR} design with custom photos and captions.` },
  { path: `/templates/night/`, lang: `en` as Lang, title: `Quiet Night Photo Calendar Template — Free & Printable`, desc: `Quiet Night photo calendar template. Free printable ${SITE_YEAR} design with custom photos and captions.` },
  ...guides.map((g) => ({ path: g.path, lang: 'en' as Lang, title: g.en.title, desc: g.en.description })),
  { path: `/zh/`, lang: `zh` as Lang, title: `${SITE_YEAR} 照片日历 — 免费定制照片日历`, desc: `免费制作属于你的 ${SITE_YEAR} 照片日历。上传 12 张照片，挑一款定制设计，下载可打印的 PDF 或 PNG。自己制作和下载都无需注册。` },
  { path: `/zh/photo-calendar-maker/`, lang: `zh` as Lang, title: `照片日历制作器 — 免费用照片做日历`, desc: `免费的照片日历制作器。上传照片、写标题，下载可打印的 PDF 或 PNG。自己制作无需注册，无水印。` },
  { path: `/zh/printable-photo-calendar/`, lang: `zh` as Lang, title: `可打印照片日历 ${SITE_YEAR} — 免费 A4 页面`, desc: `下载可打印的 ${SITE_YEAR} 照片日历。A4 竖向 210×297 毫米，附 4 个关键打印设置和纸张建议，全年 12 个月，免费无水印。` },
  { path: `/zh/materials/`, lang: `zh` as Lang, title: `照片日历素材库 — 照片、贴纸与背景`, desc: `浏览免费的照片日历素材：精美照片、贴纸和背景。点一下就能放进你的 ${SITE_YEAR} 年日历。` },
  { path: `/zh/school-photo-calendar/`, lang: `zh` as Lang, title: `${SITE_YEAR} 学年照片日历 — 免费打印制作`, desc: `免费制作 ${SITE_YEAR} 学年照片日历，记录开学、同学与里程碑。可打印，无需注册。` },
  { path: `/zh/office-photo-calendar/`, lang: `zh` as Lang, title: `${SITE_YEAR} 办公室台历 — 免费制作`, desc: `用团队照片制作专业 ${SITE_YEAR} 办公台历，标记里程碑。免费、可打印。` },
  { path: `/zh/home-photo-calendar/`, lang: `zh` as Lang, title: `${SITE_YEAR} 居家照片日历 — 免费家庭日历制作`, desc: `把家人与居家的日常做成温暖的 ${SITE_YEAR} 照片日历。免费、私密、可打印。` },
  { path: `/zh/templates/warm/`, lang: `zh` as Lang, title: `温暖的家照片日历模板 — 免费可打印`, desc: `温暖的家照片日历模板，免费打印，可换成自己的照片与文字。` },
  { path: `/zh/templates/clean/`, lang: `zh` as Lang, title: `纯净留白照片日历模板 — 免费可打印`, desc: `纯净留白照片日历模板，免费打印，可换成自己的照片与文字。` },
  { path: `/zh/templates/garden/`, lang: `zh` as Lang, title: `花园照片日历模板 — 免费可打印`, desc: `花园照片日历模板，免费打印，可换成自己的照片与文字。` },
  { path: `/zh/templates/blush/`, lang: `zh` as Lang, title: `柔粉照片日历模板 — 免费可打印`, desc: `柔粉照片日历模板，免费打印，可换成自己的照片与文字。` },
  { path: `/zh/templates/vintage/`, lang: `zh` as Lang, title: `复古纸张照片日历模板 — 免费可打印`, desc: `复古纸张照片日历模板，免费打印，可换成自己的照片与文字。` },
  { path: `/zh/templates/night/`, lang: `zh` as Lang, title: `静夜照片日历模板 — 免费可打印`, desc: `静夜照片日历模板，免费打印，可换成自己的照片与文字。` },
  ...guides.map((g) => ({ path: `/zh${g.path}`, lang: 'zh' as Lang, title: g.zh.title, desc: g.zh.description })),
  { path: `/invite/`, lang: `en` as Lang, noindex: true, title: `Add your photo to a photo calendar`, desc: `You have been invited to add one photo to a friend's photo calendar. Pick a month and upload.` },
  { path: `/zh/invite/`, lang: `zh` as Lang, noindex: true, title: `给朋友的照片日历添一张照片`, desc: `你被邀请给朋友的照片日历添一张照片。挑一个月份，上传即可。` },
]

export function routeMeta(pathname: string) {
  const cleaned = pathname.replace(/\/$/, '') || '/'
  const found = routes.find((r) => (r.path.replace(/\/$/, '') || '/') === cleaned)
  return found ?? routes[0]
}

export function useHead(pathname: string) {
  const meta = routeMeta(pathname)
  useEffect(() => {
    document.title = meta.title
    const set = (name: string, content: string, attr: 'name' | 'property' = 'name') => {
      let el = document.head.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null
      if (!el) { el = document.createElement('meta'); el.setAttribute(attr, name); document.head.appendChild(el) }
      el.content = content
    }
    set('description', meta.desc)
    set('robots', meta.noindex ? 'noindex, nofollow' : 'index, follow')
    document.documentElement.lang = meta.lang === 'zh' ? 'zh-CN' : 'en'
    set('og:title', meta.title, 'property')
    set('og:description', meta.desc, 'property')
    set('og:url', `${SITE.baseUrl}${pathname}`, 'property')
    let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link) }
    link.href = `${SITE.baseUrl}${pathname}`
  }, [meta, pathname])
}

function RoutesView() {
  const loc = useLocation()
  useHead(loc.pathname)
  const meta = routeMeta(loc.pathname)

  useEffect(() => {
    loadFromStorage()
    const unsub = useStore.subscribe(saveToStorage)
    return () => unsub()
  }, [])

  const guideSlug = (() => {
    const m = loc.pathname.match(/\/guides\/([^/]+)\/?$/)
    return m ? m[1] : null
  })()

  let page
  if (loc.pathname.includes('/invite')) page = <InvitePage />
  else if (guideSlug && getGuide(guideSlug)) page = <GuidePage slug={getGuide(guideSlug)!.slug} />
  else if (loc.pathname.includes('school-photo-calendar')) page = <ScenePage scene="school" />
  else if (loc.pathname.includes('office-photo-calendar')) page = <ScenePage scene="office" />
  else if (loc.pathname.includes('home-photo-calendar')) page = <ScenePage scene="home" />
  else if (loc.pathname.includes('/templates/')) page = <TemplatePage id={loc.pathname.split('/').filter(Boolean).pop() ?? 'warm'} />
  else if (loc.pathname.includes('materials')) page = <Materials />
  else if (loc.pathname.includes('printable-photo-calendar')) page = <ToolPage kind="printable" />
  else if (loc.pathname.includes('photo-calendar-maker')) page = <ToolPage kind="maker" />
  else page = <Home />

  return (
    <LangContext.Provider value={meta.lang}>
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{page}</main>
        <Footer />
      </div>
    </LangContext.Provider>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="*" element={<RoutesView />} />
    </Routes>
  )
}
