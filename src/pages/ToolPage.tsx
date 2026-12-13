import { Link } from 'react-router-dom'
import { ArrowRight, Check } from 'lucide-react'
import { Editor } from '../components/Editor'
import { t } from '../i18n'
import { useLang } from '../lang'
import { toolFaq } from '../faqs'
import { SITE_YEAR } from '../year'

type Kind = 'maker' | 'printable'

export function ToolPage({ kind }: { kind: Kind }) {
  const lang = useLang()
  const tr = t(lang)
  const zh = lang === 'zh'
  const p = (x: string) => (zh ? `/zh${x}` : x)

  const copy = kind === 'maker'
    ? {
        eyebrow: zh ? '四步做完 · 边做边看教程' : 'Four steps · guide stays beside you',
        h1: zh ? '照片日历制作器 — 从零开始做日历' : 'Photo Calendar Maker — Make a Calendar from Scratch',
        lead: zh
          ? '第 1 步上传照片，第 2 步选排版，第 3 步加标题和贴纸，第 4 步下载。右侧教程会跟着你的进度打勾，做完就能拿去打印。全程免费，自己制作时照片只留在你的浏览器里。'
          : 'Step 1 upload photos, step 2 choose a layout, step 3 add captions and stickers, step 4 download. The guide beside the editor ticks off each step as you go. Free, and when you make it yourself your photos never leave your browser.',
      }
    : {
        eyebrow: zh ? `可打印的 ${SITE_YEAR} 照片日历` : `Printable photo calendar ${SITE_YEAR}`,
        h1: zh ? `可打印照片日历 ${SITE_YEAR} · 免费下载 A4 页面` : `Printable Photo Calendar ${SITE_YEAR} — Free A4 Pages to Download`,
        lead: zh
          ? '要能直接打印的日历，重点不是"设计得多花哨"，而是尺寸对、分辨率够、印出来不糊。这里每一页都是 A4 竖向（210×297mm），下载 PDF 就能印，全程免费、无水印。'
          : 'A printable calendar lives or dies on three things: the right page size, enough resolution, and clean margins. Every page here is A4 portrait (210 × 297 mm), ready to print at home or at a shop — free, watermark-free.',
      }

  const sections = zh
    ? [
        { h: '你会下载到什么', items: [
          ['12 页，一月一页', '每个月单独一页，整幅照片区、大号日期格，还留了写说明的位置。'],
          ['A4 竖向 210 × 297 毫米', '默认就是标准 A4。需要别的尺寸可以在设置里换成正方形、4:3、16:9 或美式信纸。'],
          ['一个 PDF，或 12 张 PNG', '要整本打印就下 PDF；只想补印某一个月，就下单张 PNG。'],
          ['无水印、不用注册', '文件干净，下载前不需要注册；自己制作时照片也不会上传。'],
        ] },
        { h: '打印时一定要注意的 4 个设置', items: [
          ['缩放选 100%，别选"适合页面"', '打印机默认会缩小一点点，选 100% 才能保持设计好的页边距。如果边缘被裁掉，再打开"按可打印区域缩放"。'],
          ['A4 竖向、单面打印', '一页一张纸。选双面打印会把两个月印在正反面。'],
          ['纸选 120–200 克哑光', '普通复印纸太软容易卷边；稍厚一点的哑光纸挂在墙上更挺。'],
          ['色彩选普通质量即可', '这个尺寸下，"照片质量"模式只会多耗墨，肉眼几乎看不出差别。'],
        ] },
      ]
    : [
        { h: 'What you actually download', items: [
          ['12 pages, one month each', 'Every month gets its own page: a full photo area, a large date grid and room for a short caption.'],
          ['A4 portrait, 210 × 297 mm', 'A4 is the default. Square, 4:3, 16:9 and US Letter are also available in Settings if you need another size.'],
          ['One PDF, or twelve PNGs', 'Print the whole year from a single PDF, or grab a single PNG when you only need to reprint one month.'],
          ['No watermark, no account', 'Clean files. No sign-up before downloading, and your photos are never uploaded when you make it yourself.'],
        ] },
        { h: 'Four print settings that actually matter', items: [
          ['Scale 100%, not "fit to page"', 'Most printers shrink pages by default. At 100% the margins stay exactly as designed. If the edges get cropped, turn on "fit to printable area" instead.'],
          ['A4 portrait, single-sided', 'One month per sheet. Double-sided printing puts two months back to back.'],
          ['120–200 gsm matte paper', 'Copier paper is too thin and curls. Light cardstock keeps the page flat on a wall.'],
          ['Normal colour quality', 'At this size "photo quality" mode uses more ink with no visible gain.'],
        ] },
      ]

  const printGuide = zh
    ? {
        h: '在家打印，还是拿去店里？',
        p: [
          '家用喷墨打印机印 120–160 克的哑光纸完全够用，一本 12 页成本大概几块钱。缺点是慢，而且深色大图容易留滚轮印。',
          '打印店胜在纸和装订。把 PDF 发过去，说清楚：A4 竖向、单面、170–250 克哑光、顶部装订（想挂墙上就选这个）。多数店当天能取。',
        ],
        a4: 'PDF 还是 PNG？',
        a4p: '整年一起印就下 PDF，12 页在一个文件里，尺寸统一。只印某个月、或者想把日历设成手机壁纸、发到社交平台，就下 PNG。',
      }
    : {
        h: 'Home printer, or a print shop?',
        p: [
          'A home inkjet handles 120–160 gsm matte paper well, and a 12-page set costs a couple of dollars. The trade-offs are speed and the faint roller marks that heavy ink coverage can leave.',
          'A print shop wins on paper and finishing. Send the PDF and ask for A4 portrait, single-sided, 170–250 gsm matte, and top binding if you want to hang it. Most shops turn it around the same day.',
        ],
        a4: 'PDF or PNG?',
        a4p: 'Use the PDF to print the whole year — twelve pages, one consistent size. Use PNGs for a single month, a phone wallpaper or posting online.',
      }

  return (
    <div className="bg-gradient-to-b from-sand/60 to-cream">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow">{copy.eyebrow}</span>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{copy.h1}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-ink/65">{copy.lead}</p>
        </div>
      </div>

      {kind === 'maker' && (
        <section className="mx-auto mt-2 max-w-5xl px-5 sm:px-8">
          <h2 className="eyebrow text-center">{zh ? '制作流程' : 'How it works'}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            {(zh
              ? [['01', '上传照片', '选一个月，放入你的照片'], ['02', '选择排版', '上下、左右、全景等 10 种'], ['03', '加标题贴纸', '写下这一年的小故事'], ['04', '下载打印', '整本 PDF 或单张 PNG']]
              : [['01', 'Add photos', 'Drop a picture into any month'], ['02', 'Pick a layout', 'Top, side, full-bleed and more'], ['03', 'Add captions', 'Write what made the month yours'], ['04', 'Download', 'One PDF or individual PNGs']]
            ).map(([n, h, d]) => (
              <div key={n} className="card p-4">
                <div className="font-display text-2xl font-semibold text-clay">{n}</div>
                <div className="mt-1 font-semibold">{h}</div>
                <p className="mt-1 text-xs leading-relaxed text-ink/60">{d}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="mx-auto max-w-[1500px] px-3 pb-12 sm:px-6">
        <Editor />
      </div>

      {kind === 'printable' && (
        <>
          <section className="border-y border-ink/8 bg-white/60">
            <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8">
              <h2 className="font-display text-2xl font-semibold sm:text-3xl">{sections[0].h}</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {sections[0].items.map(([h, d]) => (
                  <div key={h} className="rounded-2xl border border-ink/10 bg-white p-5">
                    <div className="flex items-start gap-2">
                      <Check size={17} className="mt-0.5 shrink-0 text-sage" />
                      <h3 className="font-semibold">{h}</h3>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-ink/65">{d}</p>
                  </div>
                ))}
              </div>

              <h2 className="mt-12 font-display text-2xl font-semibold sm:text-3xl">{sections[1].h}</h2>
              <ol className="mt-6 space-y-3">
                {sections[1].items.map(([h, d], i) => (
                  <li key={h} className="flex gap-3 rounded-2xl border border-ink/10 bg-white p-4">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-clay text-xs font-bold text-white">{i + 1}</span>
                    <div>
                      <div className="text-sm font-semibold">{h}</div>
                      <p className="mt-1 text-sm leading-relaxed text-ink/65">{d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="mx-auto max-w-4xl px-5 py-14 sm:px-8">
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">{printGuide.h}</h2>
            {printGuide.p.map((para) => (
              <p key={para} className="mt-3 leading-[1.8] text-ink/70">{para}</p>
            ))}

            <h3 className="mt-9 font-display text-xl font-semibold">{printGuide.a4}</h3>
            <p className="mt-2 leading-[1.8] text-ink/70">{printGuide.a4p}</p>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
              <Link to={p('/guides/printing-tips/')} className="inline-flex items-center gap-1 text-clay hover:gap-2">
                {zh ? '更详细的打印指南（纸张、故障排查）' : 'Detailed printing guide (paper, troubleshooting)'} <ArrowRight size={15} />
              </Link>
              <Link to={p('/templates/warm/')} className="inline-flex items-center gap-1 text-clay hover:gap-2">
                {zh ? '先看 6 款模板' : 'Browse the six templates'} <ArrowRight size={15} />
              </Link>
              <Link to={p('/photo-calendar-maker/')} className="inline-flex items-center gap-1 text-clay hover:gap-2">
                {zh ? '从零开始自己做' : 'Make one from scratch'} <ArrowRight size={15} />
              </Link>
            </div>
          </section>
        </>
      )}

      <section className="mx-auto max-w-4xl px-5 py-14 sm:px-8">
        <h2 className="font-display text-2xl font-semibold">{tr.common.faq}</h2>
        <div className="mt-5 divide-y divide-ink/10 rounded-3xl border border-ink/10 bg-white px-6">
          {toolFaq(kind, lang).map(([q, a]) => (
            <details key={q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">{q}<span className="text-clay transition-transform group-open:rotate-45">+</span></summary>
              <p className="mt-3 text-sm leading-relaxed text-ink/60">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
