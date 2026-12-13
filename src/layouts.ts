export type Layout =
  | 'photo-top'
  | 'photo-bottom'
  | 'photo-left'
  | 'photo-right'
  | 'photo-bg'
  | 'photo-hero'
  | 'calendar-hero'
  | 'split'
  | 'framed'
  | 'minimal'

export interface LayoutInfo {
  id: Layout
  name: string
  nameZh: string
  desc: string
  descZh: string
  bestFor: string
  bestForZh: string
}

export const layouts: LayoutInfo[] = [
  { id: 'photo-top', name: 'Photo on top', nameZh: '照片在上', desc: 'Large photo above, calendar below', descZh: '大图在上，日历在下', bestFor: 'Family · everyday', bestForZh: '家庭 · 日常' },
  { id: 'photo-bottom', name: 'Photo below', nameZh: '照片在下', desc: 'Calendar above, photo below', descZh: '日历在上，大图在下', bestFor: 'Quotes · minimal', bestForZh: '语录 · 极简' },
  { id: 'photo-left', name: 'Photo left', nameZh: '左图右历', desc: 'Photo on the left, dates on the right', descZh: '左边照片，右边日期', bestFor: 'Portraits · pets', bestForZh: '人像 · 宠物' },
  { id: 'photo-right', name: 'Photo right', nameZh: '左历右图', desc: 'Dates on the left, photo on the right', descZh: '左边日期，右边照片', bestFor: 'Travel · landscape', bestForZh: '旅行 · 风景' },
  { id: 'photo-bg', name: 'Panorama', nameZh: '全景铺底', desc: 'Full-bleed photo with the calendar on top', descZh: '整页大图，日历叠在上面', bestFor: 'Travel · scenery', bestForZh: '旅行 · 风光' },
  { id: 'photo-hero', name: 'Big hero photo', nameZh: '大图主打', desc: 'Extra large photo, compact calendar', descZh: '超大照片，日历精简在下方', bestFor: 'Weddings · gifts', bestForZh: '婚礼 · 送礼' },
  { id: 'calendar-hero', name: 'Calendar first', nameZh: '日历主打', desc: 'Big readable calendar with a photo strip', descZh: '日历大而清晰，底部一条照片', bestFor: 'Office · planning', bestForZh: '办公 · 计划' },
  { id: 'split', name: 'Even split', nameZh: '上下均分', desc: 'Photo and calendar split 50/50', descZh: '照片与日历各占一半', bestFor: 'Balanced · all-round', bestForZh: '均衡 · 百搭' },
  { id: 'framed', name: 'Framed photo', nameZh: '相框留白', desc: 'Photo framed with generous white space', descZh: '照片加相框，四周大量留白', bestFor: 'Art · keepsakes', bestForZh: '艺术 · 纪念' },
  { id: 'minimal', name: 'Minimal', nameZh: '极简留白', desc: 'Huge month name with a small photo', descZh: '超大月份字，小照片点缀', bestFor: 'Modern · minimal', bestForZh: '现代 · 极简' },
]

export const getLayout = (id: Layout | null | undefined): LayoutInfo =>
  layouts.find((l) => l.id === id) ?? layouts[0]

export type RatioId = 'a4-portrait' | 'a4-landscape' | 'square' | 'four-three' | 'sixteen-nine' | 'letter'

export interface RatioInfo {
  id: RatioId
  name: string
  nameZh: string
  aspect: string
  pdfW: number
  pdfH: number
  desc: string
  descZh: string
}

export const ratios: RatioInfo[] = [
  { id: 'a4-portrait', name: 'A4 portrait', nameZh: 'A4 竖版', aspect: '210 / 297', pdfW: 210, pdfH: 297, desc: 'Standard print size', descZh: '标准打印尺寸' },
  { id: 'a4-landscape', name: 'A4 landscape', nameZh: 'A4 横版', aspect: '297 / 210', pdfW: 297, pdfH: 210, desc: 'Wide desk calendar', descZh: '横放台历' },
  { id: 'square', name: 'Square', nameZh: '正方形', aspect: '1 / 1', pdfW: 210, pdfH: 210, desc: 'Social · Instagram', descZh: '社交 · ins 风' },
  { id: 'four-three', name: '4:3 landscape', nameZh: '4:3 横版', aspect: '4 / 3', pdfW: 280, pdfH: 210, desc: 'Classic photo ratio', descZh: '经典照片比例' },
  { id: 'sixteen-nine', name: '16:9 wide', nameZh: '16:9 宽屏', aspect: '16 / 9', pdfW: 297, pdfH: 167, desc: 'Screen · wall display', descZh: '屏幕 · 挂屏' },
  { id: 'letter', name: 'US Letter', nameZh: '美式信纸', aspect: '216 / 279', pdfW: 216, pdfH: 279, desc: 'US standard paper', descZh: '美国标准纸张' },
]

export const getRatio = (id: RatioId | undefined): RatioInfo =>
  ratios.find((r) => r.id === id) ?? ratios[0]

export type PhotoFit = 'cover' | 'contain'
export const photoPositions = ['center', 'top', 'bottom', 'left', 'right']
