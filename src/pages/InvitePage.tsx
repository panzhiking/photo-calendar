import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { UploadCloud, Loader2, Trash2, Lock, Check, Users } from 'lucide-react'
import { useLang } from '../lang'
import { getTemplate } from '../data'
import { monthLabel } from '../lib/calendar'
import { CalendarPage } from '../components/CalendarPage'
import { EmailLogin } from '../components/EmailLogin'
import type { MonthData } from '../store'
import type { RatioId } from '../layouts'
import {
  previewInvite, listPhotos, uploadPhoto, removeMyPhoto, photoAsDataUrl,
  getMe, describeError, type InvitePreview, type InvitePhoto, type Me,
} from '../lib/invite'

const emptyMonth = (): MonthData => ({ photo: null, caption: '', note: '', sticker: null, photoFit: 'cover', photoPos: 'center', bg: null, layout: null })

/**
 * 朋友打开邀请链接后看到的页面：挑一个月份，上传一张照片。
 * 未登录时只能看房间概况（哪些月份被占了），看不到是谁传的；上传必须先登录。
 */
export function InvitePage() {
  const lang = useLang()
  const zh = lang === 'zh'

  // 预渲染时没有 window，得先判空，否则构建会崩。
  const [code] = useState(() =>
    typeof window === 'undefined' ? '' : new URLSearchParams(window.location.search).get('code')?.trim() ?? '',
  )
  const [me, setMe] = useState<Me | null>(null)
  const [preview, setPreview] = useState<InvitePreview | null>(null)
  const [mine, setMine] = useState<InvitePhoto[]>([])
  const [myPhotos, setMyPhotos] = useState<Record<number, string>>({})
  const [month, setMonth] = useState(0)
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const mounted = useRef(true)

  useEffect(() => { mounted.current = true; return () => { mounted.current = false } }, [])

  const load = useCallback(async () => {
    if (!code) { setLoading(false); return }
    setLoading(true)
    try {
      const user = await getMe()
      if (!mounted.current) return
      setMe(user)
      const pv = await previewInvite(code)
      if (!mounted.current) return
      setPreview(pv)

      if (user && pv.invite) {
        // RLS 只会返回我自己传的那几张，别人的照片在这里拿不到。
        const rows = await listPhotos(pv.invite.id)
        if (!mounted.current) return
        setMine(rows)
        const urls: Record<number, string> = {}
        for (const r of rows) {
          try { urls[r.month] = await photoAsDataUrl(r.storage_path) } catch { /* 拿不到就先空着 */ }
        }
        if (mounted.current) setMyPhotos(urls)
      }
    } catch (e) {
      if (mounted.current) setErr(describeError(e, zh))
    } finally {
      if (mounted.current) setLoading(false)
    }
  }, [code, zh])

  useEffect(() => { load() }, [load])

  const inv = preview?.invite ?? null
  const taken = new Map((preview?.months ?? []).map((m) => [m.month, m]))
  const myMonth = mine.find((p) => p.month === month)
  const closed = inv?.status === 'closed'

  const onFile = async (file: File) => {
    if (!inv || uploading) return
    setUploading(true); setErr(''); setMsg('')
    try {
      await uploadPhoto({
        code,
        inviteId: inv.id,
        month,
        file,
        uploaderName: name.trim() || null,
      })
      if (!mounted.current) return
      setMsg(zh ? `${monthLabel(month, lang)}已填好，谢谢你！` : `${monthLabel(month, lang)} is filled. Thank you!`)
      await load()
    } catch (e) {
      if (mounted.current) setErr(describeError(e, zh))
    } finally {
      if (mounted.current) setUploading(false)
    }
  }

  const drop = async (p: InvitePhoto) => {
    setErr(''); setMsg('')
    try {
      await removeMyPhoto(p)
      if (!mounted.current) return
      setMsg(zh ? '已删除，这个月又空出来了。' : 'Removed — that month is open again.')
      await load()
    } catch (e) {
      if (mounted.current) setErr(describeError(e, zh))
    }
  }

  if (!code) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold">{zh ? '这个链接不完整' : 'This link is incomplete'}</h1>
        <p className="mt-3 text-sm text-ink/60">
          {zh ? '邀请链接后面应该带一个邀请码。请让朋友把完整的链接再发一次。' : 'An invite link should end with a code. Ask your friend to send the full link again.'}
        </p>
        <Link to={zh ? '/zh/' : '/'} className="btn-primary mt-6 inline-flex px-5 py-2.5 text-sm">
          {zh ? '去做我自己的日历' : 'Make my own calendar'}
        </Link>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-sm text-ink/50">
        <Loader2 size={16} className="animate-spin" /> {zh ? '正在打开邀请…' : 'Opening the invite…'}
      </div>
    )
  }

  if (!inv) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold">{zh ? '找不到这个邀请' : 'This invite was not found'}</h1>
        <p className="mt-3 text-sm text-ink/60">
          {zh ? '链接可能已经失效，或者邀请被删掉了。' : 'The link may have expired, or the invite was deleted.'}
        </p>
        <Link to={zh ? '/zh/' : '/'} className="btn-primary mt-6 inline-flex px-5 py-2.5 text-sm">
          {zh ? '去做我自己的日历' : 'Make my own calendar'}
        </Link>
      </div>
    )
  }

  const template = getTemplate(inv.template_id)
  const ratio = (inv.ratio as RatioId) || 'a4-portrait'
  const filled = preview?.months.length ?? 0

  return (
    <div className="mx-auto w-full max-w-[1100px] px-5 py-10">
      <div className="mb-6">
        <span className="eyebrow">{zh ? '邀请' : 'Invite'}</span>
        <h1 className="mt-2 font-display text-3xl font-semibold">
          {inv.title || (zh ? '一起填满这本日历' : 'Help fill this calendar')}
        </h1>
        <p className="mt-2 text-sm text-ink/60">
          {zh
            ? `${inv.owner_name ? inv.owner_name + ' 正在做' : '你的朋友正在做'} ${inv.calendar_year} 年的照片日历，还差 ${12 - filled} 个月。挑一个月份，传一张你的照片。`
            : `${inv.owner_name ? inv.owner_name + ' is making' : 'Your friend is making'} a ${inv.calendar_year} photo calendar and ${12 - filled} months are still open. Pick a month and add one photo.`}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">{zh ? '挑一个月份' : 'Pick a month'}</h2>
            <span className="text-xs text-ink/50">{zh ? `已填 ${filled} / 12` : `${filled} of 12 filled`}</span>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {Array.from({ length: 12 }, (_, i) => {
              const t = taken.get(i)
              const isMine = t?.mine
              const active = i === month
              return (
                <button
                  key={i}
                  onClick={() => setMonth(i)}
                  className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                    active ? 'border-clay bg-clay/8' : 'border-ink/12 bg-white hover:border-clay/40'
                  }`}
                >
                  <div className="text-xs font-semibold">{monthLabel(i, lang)}</div>
                  <div className={`mt-0.5 truncate text-[11px] ${t ? 'text-sage' : 'text-ink/40'}`}>
                    {t ? (isMine ? (zh ? '你传的' : 'Yours') : t.uploader_name || (zh ? '已有人传' : 'Taken')) : zh ? '空着' : 'Open'}
                  </div>
                </button>
              )
            })}
          </div>

          <div className="mt-5 border-t border-ink/10 pt-5">
            {closed ? (
              <p className="flex items-center gap-2 rounded-xl bg-cream p-3 text-xs text-ink/60">
                <Lock size={14} /> {zh ? '这本日历已经停止接收照片了。' : 'This calendar has stopped accepting photos.'}
              </p>
            ) : !me ? (
              <div className="space-y-3">
                <p className="text-xs leading-relaxed text-ink/60">
                  {zh
                    ? '上传照片需要先登录（只用邮箱收一个验证码，不设密码）。这是为了让照片能安全地送到你朋友手里。'
                    : 'Uploading needs a quick sign-in (one code by email, no password). That is how your photo reaches your friend safely.'}
                </p>
                <EmailLogin lang={lang} onSignedIn={load} />
              </div>
            ) : myMonth ? (
              <div className="space-y-3">
                <p className="flex items-center gap-2 text-xs text-sage">
                  <Check size={14} /> {zh ? `${monthLabel(month, lang)}你已经传过照片了。` : `You already filled ${monthLabel(month, lang)}.`}
                </p>
                <div className="flex gap-2">
                  <button onClick={() => fileRef.current?.click()} disabled={uploading} className="btn-ghost flex-1 py-2 text-sm">
                    {uploading ? <Loader2 size={15} className="animate-spin" /> : <UploadCloud size={15} />}
                    {zh ? '换一张' : 'Replace'}
                  </button>
                  <button onClick={() => drop(myMonth)} className="btn-ghost py-2 text-sm text-clay">
                    <Trash2 size={15} /> {zh ? '删除' : 'Delete'}
                  </button>
                </div>
              </div>
            ) : taken.has(month) ? (
              <p className="rounded-xl bg-cream p-3 text-xs text-ink/60">
                {zh ? '这个月已经有人传了，换一个月份吧。' : 'Someone already filled this month — pick another one.'}
              </p>
            ) : (
              <div className="space-y-3">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={40}
                  placeholder={zh ? '你的名字（可不填）' : 'Your name (optional)'}
                  className="w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-clay/50"
                />
                <button onClick={() => fileRef.current?.click()} disabled={uploading} className="btn-primary w-full py-2.5 text-sm">
                  {uploading ? <Loader2 size={15} className="animate-spin" /> : <UploadCloud size={15} />}
                  {zh ? `上传 ${monthLabel(month, lang)}的照片` : `Upload a photo for ${monthLabel(month, lang)}`}
                </button>
                <p className="text-[11px] leading-relaxed text-ink/45">
                  {zh ? '照片会存到云端，只有拿到这个链接的人能传。' : 'Your photo is stored in the cloud; only people with this link can add photos.'}
                </p>
              </div>
            )}

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                e.target.value = ''
                if (!f) return
                // 「换一张」要先删掉旧的那张，数据库里一个月只留一条。
                if (myMonth) { try { await removeMyPhoto(myMonth) } catch { /* 删不掉就不换 */ } }
                await onFile(f)
              }}
            />

            {msg && <p className="mt-3 text-xs text-sage">{msg}</p>}
            {err && <p className="mt-3 text-xs text-clay">{err}</p>}
          </div>
        </div>

        <div>
          <div className="card overflow-hidden p-4">
            <div className="mx-auto w-full max-w-[320px] overflow-hidden rounded-lg shadow-card">
              <CalendarPage
                month={month}
                year={inv.calendar_year}
                data={{ ...emptyMonth(), photo: myPhotos[month] ?? null }}
                template={template}
                lang={lang}
                weekStartsOn={inv.week_starts_on === 0 ? 0 : 1}
                showHolidays={true}
                ratio={ratio}
              />
            </div>
            <p className="mt-3 text-center text-[11px] text-ink/45">
              {zh ? `${monthLabel(month, lang)}会是什么样子` : `How ${monthLabel(month, lang)} will look`}
            </p>
          </div>
          <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-ink/45">
            <Users size={13} className="mt-0.5 shrink-0" />
            {zh
              ? '你只会看到自己传的照片；别人传了什么，由发起人统一收进日历。'
              : 'You only see your own photos. Your friend collects everyone’s into the finished calendar.'}
          </p>
        </div>
      </div>
    </div>
  )
}
