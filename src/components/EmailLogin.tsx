import { useEffect, useState } from 'react'
import { Mail, KeyRound, Loader2 } from 'lucide-react'
import { getCloud } from '../cloud'
import type { Lang } from '../i18n'

interface Pending {
  email: string
  verificationId: string
  isExistingUser: boolean
}

/**
 * 邮箱验证码登录（不设密码）。
 * 发码和验证是两个独立动作：发码只发一次并把 challenge 存在组件状态里，
 * 验证时带着这份 challenge 提交，绝不在验证里重新发码。
 */
export function EmailLogin({ lang, onSignedIn }: { lang: Lang; onSignedIn?: () => void }) {
  const zh = lang === 'zh'
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [pending, setPending] = useState<Pending | null>(null)
  const [sending, setSending] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [error, setError] = useState('')
  const [cooldown, setCooldown] = useState(0)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (cooldown <= 0) return
    const id = window.setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000)
    return () => window.clearInterval(id)
  }, [cooldown])

  const send = async () => {
    if (sending) return
    const value = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError(zh ? '请输入正确的邮箱地址。' : 'Please enter a valid email address.')
      return
    }
    setSending(true)
    setError('')
    try {
      const cloud = await getCloud()
      const result = await cloud.auth.sendOtp({ email: value })
      if (result.error) {
        setError(result.error.message || (zh ? '验证码发送失败，请稍后重试。' : 'Could not send the code. Please try again.'))
        return
      }
      setPending({ email: value, verificationId: result.data.verificationId, isExistingUser: result.data.isExistingUser })
      setSent(true)
      setCooldown(60)
    } catch {
      setError(zh ? '网络异常，验证码没发出去。' : 'Network error — the code was not sent.')
    } finally {
      setSending(false)
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (verifying) return
    const value = email.trim()
    if (!pending || pending.email !== value) {
      setError(zh ? '请先给这个邮箱获取验证码。' : 'Get a code for this email first.')
      return
    }
    const token = code.trim()
    if (!/^\d{4,8}$/.test(token)) {
      setError(zh ? '请输入收到的数字验证码。' : 'Enter the numeric code from your email.')
      return
    }
    setVerifying(true)
    setError('')
    try {
      const cloud = await getCloud()
      const result = await cloud.auth.verifyOtp({
        email: pending.email,
        verificationId: pending.verificationId,
        isExistingUser: pending.isExistingUser,
        token,
      })
      if (result.error) {
        setError(result.error.message || (zh ? '验证码不对，请重新输入。' : 'That code is not right. Please try again.'))
        return
      }
      setPending(null)
      setCode('')
      onSignedIn?.()
    } catch {
      setError(zh ? '网络异常，登录没完成。' : 'Network error — sign-in did not complete.')
    } finally {
      setVerifying(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-2.5">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Mail size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={zh ? '你的邮箱' : 'Your email'}
            autoComplete="email"
            className="w-full rounded-xl border border-ink/15 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-clay/50"
          />
        </div>
        <button type="button" onClick={send} disabled={sending || cooldown > 0} className="btn-ghost shrink-0 px-3 py-2 text-xs">
          {sending ? <Loader2 size={14} className="animate-spin" /> : null}
          {cooldown > 0 ? (zh ? `${cooldown} 秒后可重发` : `Resend in ${cooldown}s`) : zh ? '获取验证码' : 'Send code'}
        </button>
      </div>

      {sent && (
        <div className="flex gap-2">
          <div className="relative flex-1">
            <KeyRound size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
            <input
              type="text"
              inputMode="numeric"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={zh ? '邮件里的验证码' : 'Code from your email'}
              autoComplete="one-time-code"
              className="w-full rounded-xl border border-ink/15 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-clay/50"
            />
          </div>
          <button type="submit" disabled={verifying} className="btn-primary shrink-0 px-4 py-2 text-xs">
            {verifying ? <Loader2 size={14} className="animate-spin" /> : null}
            {zh ? '登录' : 'Sign in'}
          </button>
        </div>
      )}

      {error && <p className="text-xs text-clay">{error}</p>}
      <p className="text-[11px] leading-relaxed text-ink/45">
        {zh
          ? '只用邮箱收一个验证码，不设密码。我们不会向任何人展示你的邮箱。'
          : 'We only send a one-time code — no password to remember. Your email is never shown to anyone.'}
      </p>
    </form>
  )
}
