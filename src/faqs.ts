import type { Lang } from './i18n'
import { SITE_YEAR } from './year'

// FAQ 只在这里写一次：页面上显示的、和 JSON-LD 里声明的，必须是同一份内容。
// Google 要求 FAQPage 结构化数据与页面可见问答一致，两处各写一份迟早会走偏。
export type QA = [question: string, answer: string]

export function toolFaq(kind: 'maker' | 'printable', lang: Lang): QA[] {
  const zh = lang === 'zh'

  if (kind === 'maker') {
    return zh
      ? [
          ['需要注册吗？', '自己制作和下载不需要注册，所有功能免费。只有「邀请好友填日历」这个玩法需要登录。'],
          ['我的照片会被上传吗？', '自己做的日历不会：所有处理都在你的浏览器里完成，照片从不离开设备。只有你主动用「邀请好友」时，朋友传的照片才会存到云端，方便你随时取用。'],
          [`可以用这个制作器做 ${SITE_YEAR} 日历吗？`, `可以。选好月份上传照片，12 个月做完后下载即可，全程免费。`],
          ['可以只做一个月吗？', '可以。每个月份都可以单独上传照片、加文字，没做的月份会保留占位样式。'],
        ]
      : [
          ['Do I need an account?', 'No — not to make and download your own calendar; everything is free. Only the "invite friends" feature asks you to sign in.'],
          ['Are my photos uploaded?', 'Not when you make a calendar yourself: all processing happens in your browser and photos never leave your device. Photos are only stored in the cloud when you use "invite friends", so friends can add theirs and you can pick them up later.'],
          [`Can I use this maker for a ${SITE_YEAR} calendar?`, `Yes. Add a photo to each month and download all twelve pages when you are done — free, with no watermark.`],
          ['Can I make just one month?', 'Yes. Each month can be edited independently; empty months keep a simple placeholder.'],
        ]
  }

  return zh
    ? [
        ['PDF 是什么尺寸？', 'A4 竖向，210 × 297 毫米，一页一个月。想要别的尺寸，在设置里换成品比例再下载。'],
        ['能拿去打印店印吗？', '可以。把 PDF 发给店家，说明 A4 竖向、单面、170–250 克哑光纸，想挂墙上就加顶部装订。'],
        ['可以只印某一个月吗？', '可以。下载那张 PNG，或者在打印对话框里只选那一页。'],
        ['用什么纸比较好？', '120–200 克哑光纸最合适。普通复印纸也能印，但边缘容易卷。'],
        ['能不能用美式信纸？', '可以。在设置里把成品比例改成"美式信纸"再下载。'],
        ['有水印吗？', '没有。下载的文件干净无水印。'],
      ]
    : [
        ['What size is the PDF?', 'A4 portrait, 210 × 297 mm, one page per month. Other sizes are available in Settings before you download.'],
        ['Can I print it at a shop?', 'Yes. Send the PDF and ask for A4 portrait, single-sided, 170–250 gsm matte, with top binding if you want to hang it.'],
        ['Can I print just one month?', 'Yes. Download the PNG for that month, or pick a single page in your print dialog.'],
        ['What paper should I use?', '120–200 gsm matte works best. Copier paper will print, but it curls at the edges.'],
        ['Does it work with US Letter?', 'Yes. Choose US Letter in Settings before downloading.'],
        ['Is there a watermark?', 'No. Your downloads are clean and watermark-free.'],
      ]
}
