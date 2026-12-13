import { getCloud } from '../cloud'
import { readImage, compressImage } from './export'

// 「邀请好友填日历」的数据层。
// 两张表：calendar_invites（房间）与 invite_photos（某个月份收到的照片）。
// 权限全部在数据库里（RLS + 两个 SECURITY DEFINER 函数），这里不做任何"是不是我的"判断。

export interface Invite {
  id: number
  code: string
  title: string
  calendar_year: number
  template_id: string
  ratio: string
  week_starts_on: number
  status: 'open' | 'closed'
  owner_name: string | null
  created_at: string
}

export interface InvitePhoto {
  id: number
  invite_id: number
  month: number
  uploader_name: string | null
  storage_path: string
  created_at: string
}

export interface InvitePreview {
  invite: {
    id: number
    title: string
    calendar_year: number
    template_id: string
    ratio: string
    week_starts_on: number
    status: 'open' | 'closed'
    owner_name: string | null
  } | null
  months: { month: number; uploader_name: string | null; mine: boolean }[]
}

export interface Me {
  id: string
  name: string | null
  email: string | null
}

// 去掉 0/o/1/l/i 这些容易看错的字符，邀请码要靠口头或聊天软件传给别人。
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'

export function makeCode(len = 12): string {
  const bytes = new Uint8Array(len)
  crypto.getRandomValues(bytes)
  let out = ''
  for (let i = 0; i < len; i++) out += ALPHABET[bytes[i] % ALPHABET.length]
  return out
}

// 这个平台会给未登录访客也发一个身份（uid 就是 'anon'，isAnonymous 为 true）。
// 所有「有没有登录」的判断都必须把这种身份算作没登录，否则访客会被当成已登录用户。
function realUser(u: any): Me | null {
  if (!u || u.isAnonymous === true || !u.id || u.id === 'anon') return null
  return { id: u.id, name: u.name ?? null, email: u.email ?? null }
}

export async function getMe(): Promise<Me | null> {
  const cloud = await getCloud()
  const { data, error } = await cloud.auth.getSession()
  if (error || !data) return null
  return realUser(data.user)
}

export async function signOut() {
  const cloud = await getCloud()
  await cloud.auth.signOut()
}

export async function createInvite(input: {
  title: string
  calendarYear: number
  templateId: string
  ratio: string
  weekStartsOn: number
  ownerName: string | null
}): Promise<Invite> {
  const cloud = await getCloud()
  const { data, error } = await cloud.database
    .from('calendar_invites')
    .insert({
      code: makeCode(12),
      title: input.title.slice(0, 60),
      calendar_year: input.calendarYear,
      template_id: input.templateId,
      ratio: input.ratio,
      week_starts_on: input.weekStartsOn,
      owner_name: input.ownerName,
    })
    .select()
  if (error) throw error
  return data[0] as Invite
}

/** 我发起过的邀请里最新的一个。 */
export async function loadMyInvite(): Promise<Invite | null> {
  const cloud = await getCloud()
  const { data, error } = await cloud.database
    .from('calendar_invites')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1)
  if (error) throw error
  return (data?.[0] as Invite) ?? null
}

export async function listPhotos(inviteId: number): Promise<InvitePhoto[]> {
  const cloud = await getCloud()
  const { data, error } = await cloud.database
    .from('invite_photos')
    .select('*')
    .eq('invite_id', inviteId)
    .order('month', { ascending: true })
  if (error) throw error
  return (data ?? []) as InvitePhoto[]
}

export async function setInviteStatus(id: number, status: 'open' | 'closed') {
  const cloud = await getCloud()
  const { data, error } = await cloud.database
    .from('calendar_invites')
    .update({ status })
    .eq('id', id)
    .select()
  if (error) throw error
  // RLS 会把不属于我的行悄悄过滤掉，所以「没报错」不等于「改成功了」。
  if (!Array.isArray(data) || data.length === 0) throw new Error('NOT_ALLOWED')
}

/** 删除邀请：房间里的照片记录会跟着删掉（外键级联），但云存储里的文件只有上传者本人能删。 */
export async function deleteInvite(id: number) {
  const cloud = await getCloud()
  const { data, error } = await cloud.database.from('calendar_invites').delete().eq('id', id).select()
  if (error) throw error
  if (!Array.isArray(data) || data.length === 0) throw new Error('NOT_ALLOWED')
}

/** 凭邀请码看房间。未登录也能看（只看得到月份占用，看不到是谁传的）。 */
export async function previewInvite(code: string): Promise<InvitePreview> {
  const cloud = await getCloud()
  const { data, error } = await cloud.database.rpc('invite_preview', { p_code: code })
  if (error) throw error
  return data as InvitePreview
}

const MAX_UPLOAD_BYTES = 20 * 1024 * 1024

export async function uploadPhoto(opts: {
  code: string
  inviteId: number
  month: number
  file: File
  uploaderName: string | null
}): Promise<InvitePhoto> {
  if (!opts.file.type.startsWith('image/')) throw new Error('NOT_IMAGE')
  if (opts.file.size > MAX_UPLOAD_BYTES) throw new Error('TOO_LARGE')

  const cloud = await getCloud()
  const { data: session, error: sessionError } = await cloud.auth.getSession()
  const me = sessionError ? null : realUser(session?.user)
  if (!me) throw new Error('NEED_LOGIN')

  // 先在浏览器里压到 1600px，再上传：打印够用，流量和存储都省。
  const dataUrl = await compressImage(await readImage(opts.file), 1600, 0.85)
  const blob = await (await fetch(dataUrl)).blob()

  // 路径由 SDK 生成：shared/<我的 uid>/invites/<邀请码>/<月份>-<随机>.jpg
  // 数据库的写入策略会校验路径必须以 shared/<我的 uid>/ 开头，别人冒充不了。
  const path = cloud.storage.sharedPath(
    me.id,
    `invites/${opts.code}/${String(opts.month + 1).padStart(2, '0')}-${makeCode(6)}.jpg`,
  )
  const uploaded = await cloud.storage.upload(path, blob, { contentType: 'image/jpeg', upsert: false })
  if (uploaded.error) throw uploaded.error

  const inserted = await cloud.database
    .from('invite_photos')
    .insert({
      invite_id: opts.inviteId,
      month: opts.month,
      uploader_name: opts.uploaderName ? opts.uploaderName.slice(0, 40) : null,
      storage_path: path,
    })
    .select()
  if (inserted.error) {
    // 唯一约束冲突（这个月已经有人传了）或房间已关闭：把刚传的文件删掉，别留垃圾。
    await cloud.storage.remove([path]).catch(() => {})
    throw inserted.error
  }
  return inserted.data[0] as InvitePhoto
}

/** 上传者删自己的照片：文件归上传者所有，所以只有他能删。 */
export async function removeMyPhoto(photo: InvitePhoto) {
  const cloud = await getCloud()
  const removed = await cloud.storage.remove([photo.storage_path])
  if (removed.error) throw removed.error
  const { data, error } = await cloud.database.from('invite_photos').delete().eq('id', photo.id).select()
  if (error) throw error
  if (!Array.isArray(data) || data.length === 0) throw new Error('NOT_ALLOWED')
}

/** 发起人把某张照片从日历里拿掉：只删记录，文件仍留在上传者那里由他自己处理。 */
export async function removePhotoRow(id: number) {
  const cloud = await getCloud()
  const { data, error } = await cloud.database.from('invite_photos').delete().eq('id', id).select()
  if (error) throw error
  if (!Array.isArray(data) || data.length === 0) throw new Error('NOT_ALLOWED')
}

export async function photoUrl(path: string, ttl = 600): Promise<string> {
  const cloud = await getCloud()
  const res = await cloud.storage.createSignedUrl(path, ttl)
  const url = res?.data?.signedUrl ?? res?.data?.signedURL ?? res?.data?.url
  if (res?.error || !url) throw res?.error ?? new Error('NO_URL')
  return url as string
}

/** 把云端那张照片取回来，变成能直接放进日历草稿的 data URL。 */
export async function photoAsDataUrl(path: string): Promise<string> {
  const url = await photoUrl(path)
  const blob = await (await fetch(url)).blob()
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

/** 把底层错误翻译成用户能看懂的一句话。 */
export function describeError(err: unknown, zh: boolean): string {
  const code = (err as { code?: string })?.code
  const raw = (err as { message?: string })?.message ?? ''
  if (raw === 'NEED_LOGIN') return zh ? '请先登录再上传照片。' : 'Please sign in before uploading.'
  if (raw === 'NOT_IMAGE') return zh ? '只能上传图片文件。' : 'Only image files can be uploaded.'
  if (raw === 'TOO_LARGE') return zh ? '这张图太大了，请换一张 20MB 以内的。' : 'That image is too large. Please pick one under 20 MB.'
  if (raw === 'NOT_ALLOWED') return zh ? '没有权限做这一步。' : 'You are not allowed to do that.'
  if (code === '23505') return zh ? '这个月已经有人传过照片了，换一个月试试。' : 'Someone already filled this month. Try another month.'
  if (code === '42501') return zh ? '没有权限做这一步。' : 'You are not allowed to do that.'
  if (code === '42P01') return zh ? '数据表还没建好。' : 'The database table is missing.'
  return raw || (zh ? '操作失败，请稍后重试。' : 'Something went wrong. Please try again.')
}
