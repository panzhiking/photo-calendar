import { SITE_YEAR } from './year'
import type { Layout } from './layouts'

export type { Layout }

export interface Template {
  id: string
  name: string
  nameZh: string
  bg: string
  text: string
  accent: string
  muted: string
  layout: Layout
  gradient: string
  serif: boolean
}

export const templates: Template[] = [
  { id: 'warm', name: 'Warm Home', nameZh: '温暖的家', bg: '#FDF7F0', text: '#3E3025', accent: '#B9633B', muted: '#9B8776', layout: 'photo-top', gradient: 'linear-gradient(140deg,#F6E6D5,#E9C7A8)', serif: true },
  { id: 'clean', name: 'Clean White', nameZh: '纯净留白', bg: '#FFFFFF', text: '#2C2A27', accent: '#84906F', muted: '#A8A399', layout: 'photo-left', gradient: 'linear-gradient(140deg,#FFFFFF,#EEEAE3)', serif: false },
  { id: 'garden', name: 'Garden', nameZh: '花园', bg: '#F4F7F0', text: '#33402F', accent: '#6E855E', muted: '#93A588', layout: 'photo-bg', gradient: 'linear-gradient(140deg,#E4EDDC,#A6BE94)', serif: true },
  { id: 'blush', name: 'Soft Blush', nameZh: '柔粉', bg: '#FFF6F3', text: '#573A36', accent: '#CF806F', muted: '#C09B93', layout: 'photo-top', gradient: 'linear-gradient(140deg,#FBE2DB,#E8A99A)', serif: true },
  { id: 'vintage', name: 'Vintage Paper', nameZh: '复古纸张', bg: '#F7F1E3', text: '#5A4632', accent: '#A2784C', muted: '#B6A187', layout: 'photo-bottom', gradient: 'linear-gradient(140deg,#F0E2C7,#C9AA7E)', serif: true },
  { id: 'night', name: 'Quiet Night', nameZh: '静夜', bg: '#F3F4F7', text: '#2E3340', accent: '#5B6B8C', muted: '#949DB2', layout: 'photo-left', gradient: 'linear-gradient(140deg,#E4E8F0,#9FADC7)', serif: false },
]

export const getTemplate = (id: string) => templates.find((t) => t.id === id) ?? templates[0]

export const stickers = ['❤️', '⭐', '🌸', '☀️', '🍃', '📷', '☕', '🐾', '🎈', '🕯️', '🦋', '🎁', '🏔️', '✈️', '🐚', '🌙', '🎂', '🌈']

export const backgrounds = ['#FDF7F0', '#FFFFFF', '#F4F7F0', '#FFF6F3', '#F7F1E3', '#EFF4FA', '#F3EEF7', '#FCF3E8']

export const monthNames = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  zh: ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'],
}

export const weekdays = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  zh: ['日', '一', '二', '三', '四', '五', '六'],
}

export interface Holiday { month: number; day: number; name: string; nameZh: string; emoji: string }

// 节日全部按「用户选中的年份」实时计算，不存常量、不写死日期。
// 复活节、母亲节、父亲节、感恩节四类节日都是浮动的，必须按年份算。
const nthWeekday = (year: number, month: number, weekday: number, n: number): number => {
  const first = new Date(year, month, 1).getDay()
  return 1 + ((weekday - first + 7) % 7) + (n - 1) * 7
}

// Anonymous Gregorian algorithm：复活节（春分后第一个满月后的周日）
const easter = (year: number): { m: number; d: number } => {
  const y = year
  const a = y % 19, b = Math.floor(y / 100), c = y % 100
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4), k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return { m: month, d: day }
}

// 同一年只算一次：12 页日历 × 多个组件会反复调用，缓存避免重复计算。
const holidayCache = new Map<number, Holiday[]>()

export function holidaysFor(year: number): Holiday[] {
  const cached = holidayCache.get(year)
  if (cached) return cached

  const eas = easter(year)
  const list: Holiday[] = [
    { month: 0, day: 1, name: "New Year's Day", nameZh: '元旦', emoji: '🎉' },
    { month: 1, day: 14, name: "Valentine's Day", nameZh: '情人节', emoji: '❤️' },
    { month: eas.m, day: eas.d, name: 'Easter', nameZh: '复活节', emoji: '🐰' },
    { month: 4, day: nthWeekday(year, 4, 0, 2), name: "Mother's Day", nameZh: '母亲节', emoji: '💐' },
    { month: 5, day: nthWeekday(year, 5, 0, 3), name: "Father's Day", nameZh: '父亲节', emoji: '👔' },
    { month: 6, day: 4, name: 'Independence Day', nameZh: '美国独立日', emoji: '🎆' },
    { month: 9, day: 31, name: 'Halloween', nameZh: '万圣节', emoji: '🎃' },
    { month: 10, day: 11, name: 'Veterans Day', nameZh: '退伍军人日', emoji: '🇺🇸' },
    { month: 10, day: nthWeekday(year, 10, 4, 4), name: 'Thanksgiving', nameZh: '感恩节', emoji: '🦃' },
    { month: 11, day: 25, name: 'Christmas', nameZh: '圣诞节', emoji: '🎄' },
    { month: 11, day: 31, name: "New Year's Eve", nameZh: '跨年夜', emoji: '🥂' },
  ]

  holidayCache.set(year, list)
  return list
}

export const guideSlugs = ['how-to-make', 'ideas', 'when-to-make', 'templates', 'photo-ideas', 'printing-tips'] as const
export type GuideSlug = typeof guideSlugs[number]

export interface Guide {
  slug: GuideSlug
  path: string
  en: { title: string; description: string; h1: string; intro: string; sections: { h: string; p: string[] }[]; faq: { q: string; a: string }[] }
  zh: { title: string; description: string; h1: string; intro: string; sections: { h: string; p: string[] }[]; faq: { q: string; a: string }[] }
}

export const guides: Guide[] = [
  {
    slug: 'how-to-make', path: '/guides/how-to-make/',
    en: {
      title: `How to Make a Photo Calendar for ${SITE_YEAR} (Free, Step by Step)`,
      description: `Learn how to make a ${SITE_YEAR} photo calendar online for free. Upload 12 photos, choose a template, add captions, and download a print-ready PDF.`,
      h1: `How to make a photo calendar for ${SITE_YEAR}`,
      intro: 'Making your own calendar is easier than it looks. You do not need design software, and you do not need to upload your photos to anyone. Here is the whole process, from choosing pictures to printing.',
      sections: [
        { h: '1. Choose 12 photos', p: ['Pick one photo per month. Landscape photos work well for the top of a page; portrait photos suit a side layout. It is fine to reuse a favourite picture more than once.', 'Save your photos somewhere easy to find, such as a folder on your desktop. JPG and PNG both work.'] },
        { h: '2. Open the free editor', p: ['Our editor runs entirely in your browser. When you make the calendar yourself there is no account to create and no upload — your pictures never leave your device.', 'Start with January, then click the next month at the top to move through the year.'] },
        { h: '3. Add a caption', p: ['A short line such as "Summer at the lake" makes a calendar feel personal. Keep it brief so the photo stays the focus.', 'You can also add a small sticker to certain months, like a heart for February or a pumpkin for October.'] },
        { h: '4. Choose a style', p: ['Pick one of the six templates. Warm Home is cosy for family photos, while Clean White suits a minimal look.', 'The style applies to all 12 months, so your calendar feels consistent.'] },
        { h: '5. Download and print', p: ['Download the PDF for a single print-ready file with all 12 pages, or download individual PNGs if you want to reorder or edit pages later.', 'Print at home on A4 paper, or send the PDF to a local print shop. Set scaling to 100% (actual size) and print single-sided.'] },
      ],
      faq: [
        { q: 'Is it really free?', a: 'Yes. Every feature is free, with no watermark and no sign-up.' },
        { q: 'What photo size should I use?', a: 'Any size works. For sharp printing, use photos at least 1500 pixels wide.' },
        { q: 'Can I edit it later?', a: 'Yes. Your progress is saved in this browser, so you can come back and finish it later.' },
      ],
    },
    zh: {
      title: `如何免费制作 ${SITE_YEAR} 年照片日历（图文步骤）`,
      description: `免费在线制作 ${SITE_YEAR} 照片日历：上传 12 张照片、选择模板、添加文字，下载可打印的 PDF。`,
      h1: `如何制作 ${SITE_YEAR} 年照片日历`,
      intro: '自己做一本日历比想象中简单。不需要设计软件，也不用把照片上传到任何地方。下面从挑照片讲到打印，一步一步来。',
      sections: [
        { h: '1. 挑好 12 张照片', p: ['每个月选一张。横幅照片适合放在页面上方，竖幅照片适合侧边排版。喜欢的照片重复用也可以。', '把照片放在容易找到的文件夹里，JPG 和 PNG 都支持。'] },
        { h: '2. 打开免费编辑器', p: ['编辑器完全在浏览器里运行。自己制作时不用注册，照片也不会上传——图片始终留在你的设备上。', '从一月开始，点上方的下一个月份就能依次做完一整年。'] },
        { h: '3. 写一句说明', p: ['像"夏天的湖边"这样短短一句，就能让日历更有纪念意义。字不要太多，让照片成为主角。', '有些月份还可以加个小贴纸，比如二月加个爱心，十月加个南瓜。'] },
        { h: '4. 选一个样式', p: ['六种模板任选。温暖的家适合家庭照片，纯净留白适合简洁风格。', '样式会应用到全部 12 个月，整本日历看起来更统一。'] },
        { h: '5. 下载并打印', p: ['下载 PDF 就能得到一个包含 12 页的文件；如果你想之后调整顺序或单独修改某页，就下载单张 PNG。', '在家用 A4 纸打印，或者把 PDF 发给当地打印店。缩放选 100%（实际大小），单面打印。'] },
      ],
      faq: [
        { q: '真的免费吗？', a: '是的，所有功能都免费，没有水印，也不用注册。' },
        { q: '照片要多大尺寸？', a: '任何尺寸都可以。想要打印清晰，建议照片宽度至少 1500 像素。' },
        { q: '之后还能改吗？', a: '可以。进度保存在当前浏览器里，随时回来接着做。' },
      ],
    },
  },
  {
    slug: 'ideas', path: '/guides/ideas/',
    en: {
      title: `12 Monthly Photo Ideas for Your ${SITE_YEAR} Calendar`,
      description: `Need ideas for your ${SITE_YEAR} calendar? Here are 12 simple monthly photo themes, from New Year walks to December gatherings.`,
      h1: `12 photo ideas for your ${SITE_YEAR} calendar, one per month`,
      intro: 'If you are staring at 12 empty months, a simple theme makes the whole project easier. Here is one idea per month — nothing complicated, just a reason to pick up the camera.',
      sections: [
        { h: 'January: fresh starts', p: ['A quiet walk, an empty road, or the first light of the year. January photos work best when they feel calm and uncluttered.'] },
        { h: 'February: people you love', p: ['Portraits of family and friends, or a favourite couple photo. A small heart sticker fits this month naturally.'] },
        { h: 'March: the first signs of spring', p: ['Buds, rain on a window, or a walk in a light jacket. These small changes are easy to forget — a calendar is a good place to keep them.'] },
        { h: 'April: everyday moments', p: ['A coffee cup, a messy desk, a Sunday morning. Ordinary photos become meaningful a year later.'] },
        { h: 'May: outdoors', p: ['A park, a garden, or a short trip. Green photos look especially good with the Garden template.'] },
        { h: 'June: celebrations', p: ['Graduations, birthdays, and long evenings. Group photos can be cropped to fit the top of a page.'] },
        { h: 'July: travel and water', p: ['Beaches, lakes, or a road trip. Landscape photos shine in a full-page layout.'] },
        { h: 'August: slow days', p: ['Afternoon light, a book, a cat on a chair. Give this month a softer, quieter picture.'] },
        { h: 'September: back to routine', p: ['A new school bag, a desk, or a familiar street. A good month for small, honest details.'] },
        { h: 'October: colour and costumes', p: ['Autumn leaves or Halloween. A pumpkin sticker is a quick, cheerful touch.'] },
        { h: 'November: gratitude', p: ['A shared meal, a warm sweater, a hand-held photo. Thanksgiving is a natural theme for this month.'] },
        { h: 'December: together', p: ['Tree lights, a dinner table, or snow outside. End the year with a photo that feels like home.'] },
      ],
      faq: [
        { q: 'Do I need professional photos?', a: 'No. Phone photos are fine. A calendar is about memories, not perfect technique.' },
        { q: 'Can I use the same theme every year?', a: 'Yes, but mixing in new photos each year makes the calendar more fun to look back on.' },
      ],
    },
    zh: {
      title: `${SITE_YEAR} 日历的 12 个月照片灵感`,
      description: `为 ${SITE_YEAR} 日历发愁？这里有 12 个月份的照片主题灵感，从新年散步到十二月团聚。`,
      h1: `${SITE_YEAR} 日历的 12 个月照片灵感`,
      intro: '面对 12 个空格子发愁？给每个月定一个小主题，整件事就变简单了。下面每月一个点子，不复杂，只是给你一个拿起相机的理由。',
      sections: [
        { h: '一月：新的开始', p: ['安静的散步、空荡的马路、年初的第一缕光。一月的照片适合干净、平和。'] },
        { h: '二月：爱的人', p: ['家人朋友的合影，或一张喜欢的双人照。这个月配一个爱心贴纸再合适不过。'] },
        { h: '三月：早春的迹象', p: ['新芽、窗上的雨滴、轻装出门的散步。这些细微变化容易被忘记，日历正好留住它们。'] },
        { h: '四月：日常片刻', p: ['一杯咖啡、凌乱的书桌、周日早晨。普通的照片，一年后反而最有意义。'] },
        { h: '五月：走进户外', p: ['公园、花园、短途旅行。绿色照片配"花园"模板尤其好看。'] },
        { h: '六月：值得庆祝的事', p: ['毕业、生日、漫长的傍晚。合影可以裁成横幅，放在页面上方。'] },
        { h: '七月：旅行与水', p: ['海边、湖边、公路旅行。横幅照片在整页排版里最出彩。'] },
        { h: '八月：慢下来的日子', p: ['午后的光、一本书、椅子上的猫。这个月适合一张柔软安静的照片。'] },
        { h: '九月：回到日常', p: ['新书包、书桌、熟悉的街道。这个月适合记录细小而真实的细节。'] },
        { h: '十月：色彩与装扮', p: ['秋叶或万圣节。加个南瓜贴纸，轻轻松松就有节日气氛。'] },
        { h: '十一月：感恩', p: ['一顿共享的晚餐、一件暖毛衣、一张抓拍。感恩节是这个月的天然主题。'] },
        { h: '十二月：团聚', p: ['圣诞树的灯、餐桌、窗外的雪。用一张有"家"的感觉的照片为一年收尾。'] },
      ],
      faq: [
        { q: '需要专业照片吗？', a: '不需要。手机拍的完全可以。日历记录的是回忆，不是摄影技术。' },
        { q: '可以每年都用同一个主题吗？', a: '可以，不过每年换些新照片，回头翻看时会有更多乐趣。' },
      ],
    },
  },
  {
    slug: 'when-to-make', path: '/guides/when-to-make/',
    en: {
      title: `When to Make Your ${SITE_YEAR} Photo Calendar (And Why Now Is Fine)`,
      description: 'Wondering when to make a next-year photo calendar? Here is a practical guide to timing, from early planning to last-minute printing.',
      h1: `When should you make a ${SITE_YEAR} photo calendar?`,
      intro: 'There is no single right time. Some people make next year\'s calendar early in autumn; others put one together in December as a gift. Both work. Here is how to decide what suits you.',
      sections: [
        { h: 'Autumn: the comfortable choice', p: ['September to November is the most relaxed time. You have photos from the whole year to choose from, and plenty of time to print and post a calendar as a gift.', 'If you send calendars to family, this is the window to aim for.'] },
        { h: 'December: fine for last-minute gifts', p: ['A calendar can be made and printed in an afternoon. If you are short on time, pick one photo you love for each month and download the PDF the same day.', 'Local print shops can often finish a small order within a day or two.'] },
        { h: 'January: starting the year with a plan', p: ['Making a calendar in January is not too late — you simply use it from February onward, or date it for the following year.', 'Some people prefer this because the year\'s photos are still fresh.'] },
        { h: 'Any time: digital first', p: ['If you plan to keep the calendar on a phone or tablet, timing does not matter at all. Download the PDF and use it as a digital wallpaper or planner.'] },
      ],
      faq: [
        { q: 'Is December too late to order prints?', a: 'Not necessarily. Digital download is instant, and many local shops offer same-day or next-day printing.' },
        { q: 'Should I include the current year\'s photos?', a: 'Yes — that is the point of a photo calendar. Choose images you want to look at for the next twelve months.' },
      ],
    },
    zh: {
      title: `什么时候做 ${SITE_YEAR} 照片日历？现在做也来得及`,
      description: '纠结什么时候做下一年的照片日历？从提前规划到临时赶工，给你一份实用的时间建议。',
      h1: `什么时候做 ${SITE_YEAR} 年照片日历合适？`,
      intro: '没有唯一正确答案。有人秋天就开始做明年的日历，有人十二月才做，当作礼物送人。两种都可以。下面帮你判断哪种适合你。',
      sections: [
        { h: '秋天：最从容的选择', p: ['九月到十一月最轻松：整年的照片都齐了，也有充足时间打印、寄给亲友。', '如果要给家人寄日历，这个时间段最合适。'] },
        { h: '十二月：临时送礼也来得及', p: ['一个下午就能做完并打印。时间紧的话，每个月选一张最喜欢的照片，当天就能下载 PDF。', '当地打印店的小批量订单通常一两天就能取。'] },
        { h: '一月：带着计划开始新年', p: ['一月做也不晚——你可以从二月开始用，或者把日期改成下一年。', '有些人更喜欢这个时候做，因为一整年的照片记忆还很新鲜。'] },
        { h: '任何时候：先用电子版', p: ['如果打算存在手机或平板上，什么时候做都无所谓。下载 PDF，当壁纸或电子计划表用就行。'] },
      ],
      faq: [
        { q: '十二月才做，打印还来得及吗？', a: '来得及。数字文件立刻就能下载，很多本地打印店还能当天或次日取件。' },
        { q: '要用今年拍的照片吗？', a: '对，这正是照片日历的意义。选那些你愿意接下来十二个月一直看到的照片。' },
      ],
    },
  },
  {
    slug: 'templates', path: '/guides/templates/',
    en: {
      title: 'How to Choose a Photo Calendar Template (6 Free Styles)',
      description: `Six free photo calendar styles for ${SITE_YEAR} — warm, minimal, garden, blush, vintage and night — and how to pick the right one for your photos.`,
      h1: 'How to choose a photo calendar template',
      intro: 'A template sets the colours, layout and overall feeling of your calendar. All six styles below are free and can be changed at any time in the editor.',
      sections: [
        { h: 'Warm Home', p: ['Cream background with a large photo at the top. Best for family photos and everyday moments. The serif type gives it a gentle, homey feel.'] },
        { h: 'Clean White', p: ['A white page with the photo beside the dates. Good if you want a calm, modern look or if your photos are already colourful.'] },
        { h: 'Garden', p: ['Soft green with the photo behind the calendar. Works well with nature photos, travel shots and anything taken outdoors.'] },
        { h: 'Soft Blush', p: ['Warm pink tones and a top photo. A lovely match for portraits, pets and celebration pictures.'] },
        { h: 'Vintage Paper', p: ['An aged paper look with the photo at the bottom. Great for old family photos or a nostalgic theme.'] },
        { h: 'Quiet Night', p: ['Cool blue-grey with a side photo. Suits evening photos, city lights and a quieter mood.'] },
      ],
      faq: [
        { q: 'Can I change the template after adding photos?', a: 'Yes. Your photos stay in place and the new style is applied instantly.' },
        { q: 'Are the templates really free?', a: 'Yes. There is no paid tier and no watermark on any style.' },
      ],
    },
    zh: {
      title: '怎么挑照片日历模板（6 种免费风格）',
      description: `6 种免费的 ${SITE_YEAR} 照片日历风格：温暖、留白、花园、柔粉、复古、静夜，以及怎么根据你的照片选对风格。`,
      h1: '怎么挑一款照片日历模板',
      intro: '模板决定日历的颜色、排版和整体感觉。下面六种风格全部免费，在编辑器里随时可以更换。',
      sections: [
        { h: '温暖的家', p: ['奶油色背景，大照片在上方。适合家庭照片和日常瞬间，衬线字体带来温柔的居家感。'] },
        { h: '纯净留白', p: ['白色页面，照片放在日期旁边。想要安静现代的感觉，或者照片本身颜色很丰富时很合适。'] },
        { h: '花园', p: ['柔和绿色，照片作为背景。适合自然、旅行和户外拍摄的照片。'] },
        { h: '柔粉', p: ['暖粉色系，照片在上方。很适合人像、宠物和庆祝类的照片。'] },
        { h: '复古纸张', p: ['做旧纸张质感，照片在下方。适合老照片或怀旧主题。'] },
        { h: '静夜', p: ['冷蓝灰色，照片在侧面。适合夜景、城市灯光和安静的氛围。'] },
      ],
      faq: [
        { q: '加完照片后还能换模板吗？', a: '可以。照片会保留在原位，新样式会立即生效。' },
        { q: '模板真的免费吗？', a: '是的。没有付费版本，任何样式都没有水印。' },
      ],
    },
  },
  {
    slug: 'photo-ideas', path: '/guides/photo-ideas/',
    en: {
      title: 'What Photos to Put in a Calendar? 7 Simple Rules',
      description: `Not sure which photos to use in your ${SITE_YEAR} calendar? Seven easy rules for choosing images that still look good twelve months from now.`,
      h1: 'Which photos should go in your calendar?',
      intro: 'You do not need a perfect photo collection. You just need twelve pictures you are happy to look at every day. These seven rules make choosing much faster.',
      sections: [
        { h: '1. One clear subject per photo', p: ['A calendar page is small. Photos with one main subject read better than busy group shots with lots of background detail.'] },
        { h: '2. Mix wide and close-up', p: ['All landscape shots can feel flat. Mix in a close-up now and then to give the year some rhythm.'] },
        { h: '3. Let the seasons show', p: ['Snow in January, flowers in May, leaves in October. Seasonal photos make a calendar feel connected to the year.'] },
        { h: '4. Include people, not just places', p: ['Landscapes are beautiful, but faces are what make you smile a year later. Aim for at least half the months to include someone you know.'] },
        { h: '5. Keep the orientation in mind', p: ['Wide photos fit the top-position templates; tall photos fit the side-position ones. You can change the crop in the editor if needed.'] },
        { h: '6. Do not overthink quality', p: ['Phone photos are fine. As long as the image is at least 1500 pixels wide, it will print clearly on A4.'] },
        { h: '7. Leave room for the unexpected', p: ['Keep two or three spare photos. When a month does not feel right, you will be glad you have an alternative ready.'] },
      ],
      faq: [
        { q: 'How many photos do I need?', a: 'Twelve, one per month. A few spares help, but they are optional.' },
        { q: 'Can I crop photos in the editor?', a: 'Yes, you can switch between filling the frame and showing the whole photo.' },
      ],
    },
    zh: {
      title: '日历里该放哪些照片？7 条简单原则',
      description: `不知道 ${SITE_YEAR} 日历该选哪些照片？7 条简单原则，帮你挑出一年后依然喜欢的照片。`,
      h1: '日历里应该放哪些照片？',
      intro: '你不需要完美的照片库，只需要十二张愿意每天看到的照片。这七条原则能帮你更快做决定。',
      sections: [
        { h: '1. 一张照片一个主角', p: ['日历页面不大。主体清晰的照片，比背景杂乱的合影更好看。'] },
        { h: '2. 远景近景搭配', p: ['全是风景照会显得单调。偶尔穿插一张特写，让整年更有节奏。'] },
        { h: '3. 让季节说话', p: ['一月的雪、五月的花、十月的落叶。季节感会让日历和这一年连在一起。'] },
        { h: '4. 不只放风景，也要有人', p: ['风景很美，但一年后让你微笑的还是熟悉的面孔。至少让半数月份出现你认识的人。'] },
        { h: '5. 注意横竖方向', p: ['横幅照片适合上方排版，竖幅照片适合侧边排版。编辑器里可以切换裁剪方式。'] },
        { h: '6. 别太纠结画质', p: ['手机拍的完全可以。只要宽度不少于 1500 像素，A4 打印就足够清晰。'] },
        { h: '7. 留几张备用', p: ['多留两三张照片。某个月觉得不对时，你会庆幸还有备选。'] },
      ],
      faq: [
        { q: '一共需要多少张照片？', a: '12 张，每月一张。多备几张更好，但不是必须。' },
        { q: '能在编辑器里裁剪吗？', a: '可以。你可以切换"填满"和"完整显示"两种模式。' },
      ],
    },
  },
  {
    slug: 'printing-tips', path: '/guides/printing-tips/',
    en: {
      title: 'How to Print a Photo Calendar at Home (A4 Guide)',
      description: `Practical tips for printing your ${SITE_YEAR} photo calendar at home or at a print shop — paper, settings, PDF vs PNG, and common problems.`,
      h1: `How to print your ${SITE_YEAR} photo calendar`,
      intro: 'Once you have downloaded your calendar, printing is straightforward. A few settings make the difference between a faded page and a crisp one.',
      sections: [
        { h: 'Choose the right file', p: ['Download the PDF if you want all twelve pages ready to print in order. Download individual PNGs if you want to print one month again later or adjust a page in another app.'] },
        { h: 'Paper matters', p: ['Standard 80gsm printer paper is fine for a quick calendar. For a gift, use 120–160gsm matte photo paper — it feels better and shows fewer fingerprints.'] },
        { h: 'Printer settings', p: ['Set paper size to A4, set scaling to 100% (actual size), and print single-sided. The page is already exactly A4, so shrinking it only narrows your margins.', 'Use the highest quality setting you are comfortable with; a calendar is twelve pages, so it will not take long.'] },
        { h: 'At a print shop', p: ['Send the PDF and ask for A4 portrait, single-sided, on matte paper. Most shops can do this in a day or two.', 'If you want it bound, ask for stapling or a spiral binding — a twelve-page calendar is light enough for either.'] },
        { h: 'Common problems', p: ['If colours look dull, check that "economy mode" is off. If the dates are cut off at the edges, your printer cannot reach the paper edge — turn on "fit to printable area" so the page shrinks a few percent instead of being cropped.', 'If photos look grainy, the original image was probably too small. A wider source photo will print more sharply.'] },
      ],
      faq: [
        { q: 'What size is the PDF?', a: 'A4 portrait, 210 × 297 mm — the standard paper size outside North America.' },
        { q: 'Will a home printer handle photo paper?', a: 'Most inkjet printers will. Check your printer manual for the supported paper weight.' },
      ],
    },
    zh: {
      title: '在家打印照片日历（A4 打印指南）',
      description: `在家或打印店打印 ${SITE_YEAR} 照片日历的实用建议：纸张、设置、PDF 与 PNG 的区别和常见问题。`,
      h1: `如何打印你的 ${SITE_YEAR} 年照片日历`,
      intro: '下载日历之后，打印很简单。几个设置上的小细节，决定了打印出来是清晰还是发灰。',
      sections: [
        { h: '选对文件', p: ['想直接按顺序打印全部 12 页，就下载 PDF。想以后重印某个月，或在其他软件里修改某一页，就下载单张 PNG。'] },
        { h: '纸张很关键', p: ['普通 80g 打印纸就够用。送人的话建议用 120–160g 哑光照片纸，手感更好，也不容易留下指纹。'] },
        { h: '打印设置', p: ['纸张设为 A4，缩放选 100%（实际大小），单面打印。页面本身就是标准 A4，缩小只会让页边距跟着变窄。', '质量选高一点；总共 12 页，不会花太久。'] },
        { h: '拿到打印店', p: ['把 PDF 发给店家，说明 A4 竖向、单面、哑光纸。多数店一两天就能取。', '想装订的话可以订书钉或线圈装，12 页很轻，两种都合适。'] },
        { h: '常见问题', p: ['颜色发灰，检查是不是开了"省墨模式"。日期被裁掉，说明打印机印不到纸边——打开"按可打印区域缩放"，让页面整体缩小几个百分点，而不是被裁掉。', '照片有颗粒感，通常是原图太小。换一张更宽的原图会更清晰。'] },
      ],
      faq: [
        { q: 'PDF 是什么尺寸？', a: 'A4 竖向，210 × 297 毫米，也就是常见的 A4 纸。' },
        { q: '家用打印机能打照片纸吗？', a: '大多数喷墨打印机可以。具体支持的纸张克重请查看打印机说明。' },
      ],
    },
  },
]

export const getGuide = (slug: string) => guides.find((g) => g.slug === slug)
