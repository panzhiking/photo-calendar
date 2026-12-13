import type { RatioId } from '../layouts'
import { getRatio } from '../layouts'

export type ExportFormat = 'pdf' | 'png'

// 导出文件名与 PDF 元数据抽成纯函数，方便脚本直接验证年份是否正确。
// 唯一入参就是用户选中的年份，不接受默认值、不读全局常量。
export function exportFileName(format: ExportFormat, year: number, pageIndex = 0): string {
  return format === 'png'
    ? `${year}-${String(pageIndex + 1).padStart(2, '0')}.png`
    : `photo-calendar-${year}.pdf`
}

export function pdfMetadata(year: number) {
  return {
    title: `Photo Calendar ${year}`,
    subject: `Printable photo calendar for ${year}`,
    keywords: `photo calendar ${year}, custom photo calendar, printable calendar`,
    creator: 'Photo Calendar',
    author: 'Photo Calendar',
  }
}

export function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function compressImage(dataUrl: string, max = 1200, quality = 0.82): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      let { width, height } = img
      if (width > max || height > max) {
        const r = Math.min(max / width, max / height)
        width = Math.round(width * r); height = Math.round(height * r)
      }
      const canvas = document.createElement('canvas')
      canvas.width = width; canvas.height = height
      canvas.getContext('2d')?.drawImage(img, 0, 0, width, height)
      resolve(canvas.toDataURL('image/jpeg', quality))
    }
    img.src = dataUrl
  })
}

// 库在这里才加载，首屏不下载它们。
// year 由调用方传入用户选中的年份——这里不读任何默认值，
// 所以文件名的年份永远等于用户在编辑器里选的那一年。
export async function exportCalendar(
  nodes: HTMLElement[],
  format: ExportFormat,
  options: { ratio: RatioId; year: number },
  onProgress?: (n: number, total: number) => void,
) {
  const { year } = options
  const { toPng } = await import('html-to-image')
  // 2.5 倍：A4 竖版约 1985px 宽，落在纸上约 240 DPI。
  // 家用喷墨和大多数打印店都够用；再往上文件体积和内存涨得太快，手机上容易失败。
  const shot = (el: HTMLElement) => toPng(el, { pixelRatio: 2.5, cacheBust: true, backgroundColor: '#FFFFFF' })

  if (format === 'png') {
    for (let i = 0; i < nodes.length; i++) {
      onProgress?.(i + 1, nodes.length)
      const url = await shot(nodes[i])
      const a = document.createElement('a')
      a.download = exportFileName('png', year, i)
      a.href = url; a.click()
      await new Promise((r) => setTimeout(r, 220))
    }
    return
  }

  const { jsPDF } = await import('jspdf')
  const r = getRatio(options.ratio)
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [r.pdfW, r.pdfH] })
  pdf.setProperties(pdfMetadata(year))
  const w = pdf.internal.pageSize.getWidth()
  const h = pdf.internal.pageSize.getHeight()
  for (let i = 0; i < nodes.length; i++) {
    onProgress?.(i + 1, nodes.length)
    const url = await shot(nodes[i])
    if (i > 0) pdf.addPage()
    pdf.addImage(url, 'PNG', 0, 0, w, h)
  }
  pdf.save(exportFileName('pdf', year))
}
