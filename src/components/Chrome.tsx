import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CalendarDays, ArrowRight } from 'lucide-react'
import { t, type Lang } from '../i18n'
import { SITE_YEAR } from '../year'
import { useLang } from '../lang'

function switchPath(pathname: string, lang: Lang): string {
  const isZh = pathname === '/zh' || pathname.startsWith('/zh/')
  const rest = isZh ? pathname.replace(/^\/zh/, '') || '/' : pathname
  const clean = rest.replace(/\/$/, '') || '/'
  return lang === 'zh' ? `/zh${clean === '/' ? '/' : clean + '/'}` : clean === '/' ? '/' : clean + '/'
}

export function Header({ minimal = false }: { minimal?: boolean }) {
  const lang = useLang()
  const loc = useLocation()
  const navigate = useNavigate()
  const tr = t(lang)
  const goLang = () => navigate(switchPath(loc.pathname, lang === 'en' ? 'zh' : 'en'))

  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-cream/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link to={lang === 'zh' ? '/zh/' : '/'} className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-clay text-white"><CalendarDays size={19} /></span>
          <span className="font-display text-lg font-semibold tracking-tight">{lang === 'zh' ? `日历 ${SITE_YEAR}` : 'Calendar'} <span className="text-clay">{SITE_YEAR}</span></span>
        </Link>

        {!minimal && (
          <nav className="hidden items-center gap-1 md:flex">
            <Link to={switchPath('/photo-calendar-maker/', lang)} className="rounded-full px-3.5 py-2 text-sm font-medium text-ink/70 hover:text-clay">{tr.nav.maker}</Link>
            <Link to={switchPath('/materials/', lang)} className="rounded-full px-3.5 py-2 text-sm font-medium text-ink/70 hover:text-clay">{lang === 'zh' ? '素材库' : 'Materials'}</Link>
            <Link to={switchPath('/printable-photo-calendar/', lang)} className="rounded-full px-3.5 py-2 text-sm font-medium text-ink/70 hover:text-clay">{tr.nav.printable}</Link>
            <Link to={switchPath('/guides/how-to-make/', lang)} className="rounded-full px-3.5 py-2 text-sm font-medium text-ink/70 hover:text-clay">{tr.nav.guides}</Link>
          </nav>
        )}

        <div className="flex items-center gap-2">
          <button onClick={goLang} aria-label="Switch language"
            className="rounded-full border border-ink/15 bg-white px-3 py-1.5 text-xs font-semibold hover:border-clay/40">
            {tr.topbar.switch}
          </button>
          {!minimal && (
            <Link to={switchPath('/photo-calendar-maker/', lang)} className="btn-primary py-2 text-sm">
              {tr.common.ctaSmall} <ArrowRight size={15} />
            </Link>
          )}
        </div>
      </div>
      <div className="border-t border-ink/8 bg-sage/8 py-1.5 text-center text-[11px] text-ink/55">
        {tr.topbar.free}
      </div>
    </header>
  )
}

export function Footer() {
  const lang = useLang()
  const tr = t(lang)
  const p = (x: string) => switchPath(x, lang)
  return (
    <footer className="border-t border-ink/10 bg-white/60">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:grid-cols-3 sm:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-clay text-white"><CalendarDays size={17} /></span>
            <span className="font-display text-base font-semibold">{lang === 'zh' ? `日历 ${SITE_YEAR}` : `Calendar ${SITE_YEAR}`}</span>
          </div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink/60">{tr.common.footerNote}</p>
        </div>
        <div>
          <h4 className="text-sm font-semibold">{lang === 'zh' ? '页面' : 'Explore'}</h4>
          <div className="mt-3 flex flex-col gap-2 text-sm text-ink/60">
            <Link to={p('/photo-calendar-maker/')} className="hover:text-clay">{tr.nav.maker}</Link>
            <Link to={p('/templates/warm/')} className="hover:text-clay">{lang === 'zh' ? '日历模板' : 'Templates'}</Link>
            <Link to={p('/materials/')} className="hover:text-clay">{lang === 'zh' ? '素材库' : 'Materials'}</Link>
            <Link to={p('/printable-photo-calendar/')} className="hover:text-clay">{tr.nav.printable}</Link>
            <Link to={p('/guides/how-to-make/')} className="hover:text-clay">{tr.nav.guides}</Link>
            <Link to={p('/school-photo-calendar/')} className="hover:text-clay">{lang === 'zh' ? '学年日历' : 'School calendar'}</Link>
            <Link to={p('/office-photo-calendar/')} className="hover:text-clay">{lang === 'zh' ? '办公台历' : 'Office calendar'}</Link>
            <Link to={p('/home-photo-calendar/')} className="hover:text-clay">{lang === 'zh' ? '居家日历' : 'Home calendar'}</Link>
          </div>
        </div>
        <div>
          <h4 className="text-sm font-semibold">{lang === 'zh' ? '你的隐私' : 'Your privacy'}</h4>
          <p className="mt-3 text-sm leading-relaxed text-ink/60">
            {lang === 'zh'
              ? '自己做日历：照片只留在你的设备上，不上传。只有用「邀请好友」时，朋友传的照片才会存到云端，删掉邀请后记录即消失。'
              : 'Making your own calendar: photos stay on your device. Only when you use "invite friends" are friends’ photos stored in the cloud, and deleting the invite removes the records.'}
          </p>
        </div>
      </div>
      <div className="border-t border-ink/8 py-5 text-center text-xs text-ink/45">© {SITE_YEAR} Calendar {SITE_YEAR}</div>
    </footer>
  )
}
