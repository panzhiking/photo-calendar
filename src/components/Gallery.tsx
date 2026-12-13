import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { presets, presetName, presetDesc, sceneLabels, type Preset } from '../presets'
import { getTemplate } from '../data'
import { type Lang } from '../i18n'
import { useStore } from '../store'
import { SITE_YEAR } from '../year'
import { CalendarPage } from './CalendarPage'

export function PresetCard({ preset, lang, onUse }: { preset: Preset; lang: Lang; onUse?: (p: Preset) => void }) {
  const navigate = useNavigate()
  const template = getTemplate(preset.templateId)
  // 成品画廊是营销位，样张年份跟 SITE_YEAR 固定，避免用户存过别的年份后首页缩略图跳动。
  const year = SITE_YEAR

  const use = () => {
    if (onUse) onUse(preset)
    else {
      useStore.getState().applyPreset(preset.templateId, preset.months, preset.ratio)
      navigate(lang === 'zh' ? '/zh/photo-calendar-maker/' : '/photo-calendar-maker/')
    }
  }

  return (
    <div className="card group overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-soft">
      <div className="relative bg-sand/50 p-4 pb-0">
        <div className="mx-auto w-[62%] overflow-hidden rounded-lg shadow-card">
          <CalendarPage month={0} year={year} data={preset.months[0]} template={template} lang={lang} weekStartsOn={1} showHolidays={true} ratio={preset.ratio} />
        </div>
        <div className="absolute bottom-3 left-4 flex -space-x-3">
          {[1, 4, 7].map((m) => (
            <img key={m} src={preset.months[m].photo ?? ''} alt="" className="h-9 w-9 rounded-full border-2 border-white object-cover shadow-sm" />
          ))}
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-display text-xl font-semibold">{presetName(preset, lang)}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-ink/60">{presetDesc(preset, lang)}</p>
        <button onClick={use} className="btn-primary mt-4 w-full py-2.5">
          {lang === 'zh' ? '用这个做日历' : 'Use this design'} <ArrowRight size={15} />
        </button>
      </div>
    </div>
  )
}

export function Gallery({ lang }: { lang: Lang }) {
  const navigate = useNavigate()
  const [showAll, setShowAll] = useState(false)
  const [scene, setScene] = useState('all')
  const filtered = scene === 'all' ? presets : presets.filter((p) => p.scene === scene)
  const list = showAll || scene !== 'all' ? filtered : filtered.slice(0, 3)

  const handleUse = (p: Preset) => {
    useStore.getState().applyPreset(p.templateId, p.months, p.ratio)
    navigate(lang === 'zh' ? '/zh/photo-calendar-maker/' : '/photo-calendar-maker/')
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow inline-flex items-center gap-2"><Sparkles size={14} /> {lang === 'zh' ? '成品推荐' : 'Ready-made designs'}</span>
          <h2 className="section-title mt-3">{lang === 'zh' ? '喜欢哪个，直接用它' : 'See something you love? Just use it'}</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/60">
            {lang === 'zh'
              ? '这些都是做好的完整日历。点「用这个做日历」，12 个月的照片、样式和文字会一次装进编辑器，你再改成自己的就可以。'
              : 'These are finished, complete calendars. Click "Use this design" and all 12 months of photos, styling and captions load into the editor — then make it yours.'}
          </p>
        </div>
        <button onClick={() => setShowAll((v) => !v)} className="btn-ghost py-2 text-sm">
          {showAll ? (lang === 'zh' ? '收起' : 'Show less') : (lang === 'zh' ? `看全部 ${presets.length} 款` : `See all ${presets.length} designs`)}
        </button>
      </div>

      <div className="grid-scroll mt-8 flex gap-2 overflow-x-auto pb-2">
        {Object.entries(sceneLabels).map(([key, label]) => (
          <button key={key} onClick={() => { setScene(key); setShowAll(false) }}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              scene === key ? 'bg-clay text-white shadow-soft' : 'border border-ink/15 bg-white text-ink/70 hover:border-clay/40'
            }`}>
            {lang === 'zh' ? label.zh : label.en}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => <PresetCard key={p.id} preset={p} lang={lang} onUse={handleUse} />)}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-3xl bg-sage/10 px-6 py-6 text-sm text-ink/70">
        <span className="flex items-center gap-2"><CheckIcon /> {lang === 'zh' ? '一键套用全部 12 个月' : 'One click fills all 12 months'}</span>
        <span className="flex items-center gap-2"><CheckIcon /> {lang === 'zh' ? '每张照片都能换成自己的' : 'Swap any photo for your own'}</span>
        <span className="flex items-center gap-2"><CheckIcon /> {lang === 'zh' ? '免费，无水印' : 'Free, no watermark'}</span>
      </div>
    </section>
  )
}

function CheckIcon() {
  return <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sage text-[10px] leading-none text-white">✓</span>
}
