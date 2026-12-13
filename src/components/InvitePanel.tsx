import { useCallback, useEffect, useRef, useState } from 'react'
import { Users, Link2, Copy, RefreshCw, Check, Loader2, Trash2, Lock, Unlock, ImagePlus } from 'lucide-react'
import { useStore, saveToStorage } from '../store'
import { useLang } from '../lang'
import { monthLabel } from '../lib/calendar'
import { compressImage } from '../lib/export'
import {
  createInvite, loadMyInvite, listPhotos, setInviteStatus, deleteInvite,
  photoUrl, photoAsDataUrl, removePhotoRow, getMe, signOut, describeError,
  type Invite, type InvitePhoto, type Me,
} from '../lib/invite'
import { EmailLogin } from './EmailLogin'

/** 发起人面板：建邀请链接、看收到了哪些照片、一键放进日历。 */
export function InvitePanel() {
  const lang = useLang()
  const zh = lang === 'zh'
  const s = useStore()
  const [me, setMe] = useState<Me | null>(null)
  const [checking, setChecking] = useState(true)
  const [invite, setInvite] = useState<Invite | null>(null)
  const [photos, setPhotos] = useState<InvitePhoto[]>([])
  const [thumbs, setThumbs] = useState<Record<number, string>>({})
  const [title, setTitle] = useState('')
  const [busy, setBusy] = useState(false)
  const [applying, setApplying] = useState<number | null>(null)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [copied, setCopied] = useState(false)
  const mounted = useRef(true)

  useEffect(() => { mounted.current = true; return () => { mounted.current = false } }, [])

  const refresh = useCallback(async (inv: Invite) => {
    const rows = await listPhotos(inv.id)
    if (!mounted.current) return
    setPhotos(rows)
    const next: Record<number, string> = {}
    for (const p of rows) {
      try { next[p.month] = await photoUrl(p.storage_path) } catch { /* 缩略图拿不到就先空着 */ }
    }
    if (mounted.current) setThumbs(next)
  }, [])

  const bootstrap = useCallback(async () => {
    setChecking(true)
    try {
      const user = await getMe()
      if (!mounted.current) return
      setMe(user)
      if (user) {
        const inv = await loadMyInvite()
        if (!mounted.current) return
        setInvite(inv)
        if (inv) await refresh(inv)
      }
    } catch (e) {
      if (mounted.current) setErr(describeError(e, zh))
    } finally {
      if (mounted.current) setChecking(false)
    }
  }, [refresh, zh])

  useEffect(() => { bootstrap() }, [bootstrap])

  const inviteLink = invite
    ? `${window.location.origin}${zh ? '/zh' : ''}/invite/?code=${invite.code}`
    : ''

  const create = async () => {
    if (busy) return
    setBusy(true); setErr(''); setMsg('')
    try {
      const inv = await createInvite({
        title: title.trim(),
        calendarYear: s.calendarYear,
        templateId: s.templateId,
        ratio: s.ratio,
        weekStartsOn: s.weekStartsOn,
        ownerName: me?.name ?? null,
      })
      if (!mounted.current) return
      setInvite(inv)
      setPhotos([]); setThumbs({})
      setMsg(zh ? '邀请链接已创建，发给朋友就行。' : 'Invite link ready — send it to your friends.')
    } catch (e) {
      if (mounted.current) setErr(describeError(e, zh))
    } finally {
      if (mounted.current) setBusy(false)
    }
  }

  const applyOne = async (p: InvitePhoto) => {
    if (applying !== null) return
    setApplying(p.month); setErr(''); setMsg('')
    try {
      const raw = await photoAsDataUrl(p.storage_path)
      // 存进草稿前再压一次：12 张 data URL 很容易把浏览器本地存储撑满。
      const small = await compressImage(raw, 1200, 0.8)
      s.setPhoto(p.month, small)
      const saved = saveToStorage()
      setMsg(saved
        ? (zh ? `${monthLabel(p.month, lang)}的照片已放进日历。` : `${monthLabel(p.month, lang)} is now in your calendar.`)
        : (zh ? '已放进日历，但浏览器本地存储满了，刷新页面可能会丢。建议先下载 PDF。' : 'Added, but your browser storage is full — it may be lost on reload. Download the PDF first.'))
    } catch (e) {
      setErr(describeError(e, zh))
    } finally {
      setApplying(null)
    }
  }

  const applyAll = async () => {
    if (applying !== null || photos.length === 0) return
    setApplying(-1); setErr(''); setMsg('')
    try {
      for (const p of photos) {
        const raw = await photoAsDataUrl(p.storage_path)
        s.setPhoto(p.month, await compressImage(raw, 1200, 0.8))
      }
      const saved = saveToStorage()
      setMsg(saved
        ? (zh ? `已把 ${photos.length} 张照片放进日历。` : `Added all ${photos.length} photos to your calendar.`)
        : (zh ? '已放进去，但浏览器本地存储满了，刷新可能会丢。建议先下载 PDF。' : 'Added, but your browser storage is full — it may be lost on reload. Download the PDF first.'))
    } catch (e) {
      setErr(describeError(e, zh))
    } finally {
      setApplying(null)
    }
  }

  const toggleStatus = async () => {
    if (!invite || busy) return
    setBusy(true); setErr('')
    try {
      const next = invite.status === 'open' ? 'closed' : 'open'
      await setInviteStatus(invite.id, next)
      setInvite({ ...invite, status: next })
    } catch (e) {
      setErr(describeError(e, zh))
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    if (!invite || busy) return
    if (!window.confirm(zh ? '删除这个邀请？朋友传的照片记录会一起删掉，链接立刻失效。' : 'Delete this invite? All received photos are removed and the link stops working.')) return
    setBusy(true); setErr('')
    try {
      await deleteInvite(invite.id)
      setInvite(null); setPhotos([]); setThumbs({})
      setMsg(zh ? '邀请已删除。' : 'Invite deleted.')
    } catch (e) {
      setErr(describeError(e, zh))
    } finally {
      setBusy(false)
    }
  }

  const dropPhoto = async (p: InvitePhoto) => {
    setErr('')
    try {
      await removePhotoRow(p.id)
      setPhotos((rows) => rows.filter((r) => r.id !== p.id))
      setThumbs((t) => { const next = { ...t }; delete next[p.month]; return next })
    } catch (e) {
      setErr(describeError(e, zh))
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setMsg(inviteLink)
    }
  }

  if (checking) {
    return (
      <div className="flex items-center gap-2 text-xs text-ink/50">
        <Loader2 size={14} className="animate-spin" /> {zh ? '正在检查登录状态…' : 'Checking sign-in…'}
      </div>
    )
  }

  if (!me) {
    return (
      <div className="space-y-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <Users size={16} className="text-clay" /> {zh ? '邀请好友一起填日历' : 'Invite friends to fill your calendar'}
        </h3>
        <p className="text-xs leading-relaxed text-ink/60">
          {zh
            ? '自己一个人做日历不需要登录。只有收发朋友照片这一步要登录：朋友传的照片会存到云端，你随时打开都能收到。'
            : 'Making a calendar on your own needs no account. Only sharing photos does: your friends’ photos are stored in the cloud so you can pick them up any time.'}
        </p>
        <EmailLogin lang={lang} onSignedIn={bootstrap} />
        {err && <p className="text-xs text-clay">{err}</p>}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <Users size={16} className="text-clay" /> {zh ? '邀请好友一起填日历' : 'Invite friends to fill your calendar'}
        </h3>
        <button onClick={async () => { await signOut(); setMe(null); setInvite(null); setPhotos([]) }} className="text-[11px] text-ink/40 hover:text-ink">
          {zh ? '退出登录' : 'Sign out'}
        </button>
      </div>

      {!invite ? (
        <div className="space-y-2.5">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={60}
            placeholder={zh ? '给这本日历起个名字（可不填）' : 'Name this calendar (optional)'}
            className="w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-clay/50"
          />
          <button onClick={create} disabled={busy} className="btn-primary w-full py-2.5 text-sm">
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Link2 size={15} />}
            {zh ? '创建邀请链接' : 'Create invite link'}
          </button>
          <p className="text-[11px] leading-relaxed text-ink/45">
            {zh
              ? `链接按你现在的设置生成：${s.calendarYear} 年。朋友点开就能挑月份传照片。`
              : `The link uses your current setup: ${s.calendarYear}. Friends open it and pick a month to fill.`}
          </p>
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-ink/10 bg-cream/60 p-3">
            <div className="text-[11px] text-ink/50">{zh ? '邀请链接' : 'Invite link'}</div>
            <div className="mt-1 break-all text-xs text-ink/80">{inviteLink}</div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button onClick={copy} className="btn-ghost py-1.5 text-xs">
                {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? (zh ? '已复制' : 'Copied') : zh ? '复制链接' : 'Copy link'}
              </button>
              <button onClick={() => refresh(invite)} className="btn-ghost py-1.5 text-xs">
                <RefreshCw size={13} /> {zh ? '刷新' : 'Refresh'}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">
              {zh ? `已收到 ${photos.length} / 12 张` : `${photos.length} of 12 months filled`}
            </span>
            <span className={invite.status === 'open' ? 'text-sage' : 'text-ink/40'}>
              {invite.status === 'open' ? (zh ? '接收中' : 'Open') : zh ? '已停止接收' : 'Closed'}
            </span>
          </div>

          {photos.length > 0 ? (
            <>
              <div className="grid grid-cols-3 gap-2">
                {photos.map((p) => (
                  <div key={p.id} className="overflow-hidden rounded-xl border border-ink/10 bg-white">
                    {thumbs[p.month] ? (
                      <img src={thumbs[p.month]} alt="" className="h-20 w-full object-cover" />
                    ) : (
                      <div className="flex h-20 items-center justify-center text-[11px] text-ink/35">{monthLabel(p.month, lang)}</div>
                    )}
                    <div className="p-1.5">
                      <div className="truncate text-[10px] font-semibold">{monthLabel(p.month, lang)}</div>
                      <div className="truncate text-[10px] text-ink/45">{p.uploader_name || (zh ? '朋友' : 'Friend')}</div>
                      <div className="mt-1 flex gap-1">
                        <button onClick={() => applyOne(p)} disabled={applying !== null} className="flex-1 rounded-lg bg-clay/10 py-1 text-[10px] font-semibold text-clay hover:bg-clay/20">
                          {applying === p.month ? '…' : zh ? '放进日历' : 'Use'}
                        </button>
                        <button onClick={() => dropPhoto(p)} className="rounded-lg px-1 text-ink/35 hover:text-clay" title={zh ? '从日历里拿掉' : 'Remove'}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={applyAll} disabled={applying !== null} className="btn-primary w-full py-2.5 text-sm">
                {applying === -1 ? <Loader2 size={15} className="animate-spin" /> : <ImagePlus size={15} />}
                {zh ? '全部放进日历' : 'Add all to my calendar'}
              </button>
            </>
          ) : (
            <p className="rounded-xl bg-cream p-3 text-[11px] leading-relaxed text-ink/55">
              {zh ? '还没有人传照片。把链接发给朋友，他们挑一个月份上传，你在这里刷新就能看到。' : 'No photos yet. Send the link to your friends — once someone uploads, hit Refresh here.'}
            </p>
          )}

          <div className="flex flex-wrap gap-2 border-t border-ink/10 pt-3">
            <button onClick={toggleStatus} disabled={busy} className="btn-ghost py-1.5 text-xs">
              {invite.status === 'open' ? <Lock size={13} /> : <Unlock size={13} />}
              {invite.status === 'open' ? (zh ? '停止接收' : 'Stop receiving') : zh ? '重新开放' : 'Reopen'}
            </button>
            <button onClick={remove} disabled={busy} className="btn-ghost py-1.5 text-xs text-clay">
              <Trash2 size={13} /> {zh ? '删除邀请' : 'Delete invite'}
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-ink/45">
            {zh
              ? '朋友传的照片存在云端，只有拿到链接的人能传。删掉邀请后照片记录会消失，但云端的文件只有上传者本人能删除。'
              : 'Photos live in the cloud and only people with the link can add them. Deleting the invite removes the records; the stored files can only be deleted by the person who uploaded them.'}
          </p>
        </>
      )}

      {msg && <p className="text-xs text-sage">{msg}</p>}
      {err && <p className="text-xs text-clay">{err}</p>}
    </div>
  )
}
