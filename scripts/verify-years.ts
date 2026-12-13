// 年份验收脚本：直接跑 src 里的真实模块，不复制算法。
// 用法：npx tsx scripts/verify-years.ts
//
// 验收标准（用户提出）：
//   手动把年份选到 2026 和 2028，各导出一份 PDF，
//   日历网格第一天的星期、四类节日日期、文件名里的年份三样都必须正确。
// 这里把「三样」都变成可断言的检查，跑的就是导出和渲染实际调用的函数。

import { monthCells, weekdayOrder } from '../src/lib/calendar'
import { holidaysFor, templates } from '../src/data'
import { exportFileName, pdfMetadata } from '../src/lib/export'
import { DEFAULT_CALENDAR_YEAR, CALENDAR_YEARS } from '../src/year'
import { useStore } from '../src/store'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { CalendarPage } from '../src/components/CalendarPage'

let failed = 0
let passed = 0
const ok = (cond: boolean, msg: string, show = false) => {
  if (!cond) { failed++; console.log(`  ✗ ${msg}`) }
  else { passed++; if (show) console.log(`  ✓ ${msg}`) }
}
const eq = (actual: unknown, expected: unknown, msg: string, show = false) => {
  const pass = JSON.stringify(actual) === JSON.stringify(expected)
  if (!pass) { failed++; console.log(`  ✗ ${msg} — 实际 ${JSON.stringify(actual)}，应为 ${JSON.stringify(expected)}`) }
  else { passed++; if (show) console.log(`  ✓ ${msg} — ${JSON.stringify(actual)}`) }
  return pass
}

const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// 四类浮动节日的标准答案（独立于被测代码手写，用来交叉验证算法）
const EXPECTED: Record<number, Record<string, string>> = {
  2026: { Easter: '2026-04-05', "Mother's Day": '2026-05-10', "Father's Day": '2026-06-21', Thanksgiving: '2026-11-26' },
  2027: { Easter: '2027-03-28', "Mother's Day": '2027-05-09', "Father's Day": '2027-06-20', Thanksgiving: '2027-11-25' },
  2028: { Easter: '2028-04-16', "Mother's Day": '2028-05-14', "Father's Day": '2028-06-18', Thanksgiving: '2028-11-23' },
}

const YEARS = [2026, 2027, 2028]

console.log('== 1. 日历网格：每个月第一天落在哪一列 ==')
for (const year of YEARS) {
  console.log(`\n  ${year}`)
  let gridOk = 0
  for (const weekStartsOn of [1, 0] as const) {
    for (let m = 0; m < 12; m++) {
      const cells = monthCells(m, weekStartsOn, true, year)
      const trueDow = new Date(year, m, 1).getDay()
      const idx = cells.findIndex((c) => c.day === 1)
      const col = idx % 7
      const label = weekdayOrder(weekStartsOn, 'en')[col]
      const trueLabel = WEEKDAY[trueDow]
      if (label !== trueLabel) {
        failed++
        console.log(`  ✗ ${year}-${MONTH[m]} 首日错位：网格列是 ${label}，实际是 ${trueLabel}（weekStartsOn=${weekStartsOn}）`)
      } else gridOk++

      const trueDays = new Date(year, m + 1, 0).getDate()
      const filled = cells.filter((c) => c.day !== null).length
      if (filled !== trueDays) {
        failed++
        console.log(`  ✗ ${year}-${MONTH[m]} 天数错：网格 ${filled} 天，实际 ${trueDays} 天`)
      }
      // 网格必须整周，且首尾补齐
      if (cells.length % 7 !== 0) { failed++; console.log(`  ✗ ${year}-${MONTH[m]} 网格行数不是整周`) }
    }
  }
  console.log(`    24 个组合（12 月 × 周一/周日起始）通过 ${gridOk}/24`)
}

console.log('\n== 2. 四类浮动节日 ==')
for (const year of YEARS) {
  const list = holidaysFor(year)
  console.log(`\n  ${year}`)
  for (const name of Object.keys(EXPECTED[year])) {
    const h = list.find((x) => x.name === name)
    const actual = h ? `${year}-${String(h.month + 1).padStart(2, '0')}-${String(h.day).padStart(2, '0')}` : '缺失'
    const pass = eq(actual, EXPECTED[year][name], `${name}`)
    if (pass) console.log(`    ✓ ${name.padEnd(14)} ${actual}`)
  }
  // 固定节日抽查
  const xmas = list.find((x) => x.name === 'Christmas')!
  eq(`${xmas.month}-${xmas.day}`, '11-25', 'Christmas 固定 12/25')
}

console.log('\n== 3. 导出文件名 / PDF 元数据 ==')
for (const year of YEARS) {
  const pdf = exportFileName('pdf', year)
  const png = exportFileName('png', year, 0)
  const meta = pdfMetadata(year)
  eq(pdf, `photo-calendar-${year}.pdf`, 'PDF 文件名')
  eq(png, `${year}-01.png`, 'PNG 文件名')
  eq(meta.title, `Photo Calendar ${year}`, 'PDF 标题')
  ok(meta.subject.includes(String(year)), 'PDF subject 含年份')
  ok(meta.keywords.includes(String(year)), 'PDF keywords 含年份')
  console.log(`    ${pdf.padEnd(26)} title="${meta.title}"`)
}

console.log('\n== 4. 默认值只做初始值，不锁死年份 ==')
const initial = useStore.getState().calendarYear
eq(initial, DEFAULT_CALENDAR_YEAR, 'store 初始年份 = DEFAULT_CALENDAR_YEAR', true)
ok(CALENDAR_YEARS.includes(2026) && CALENDAR_YEARS.includes(2028), '选择器覆盖 2026 与 2028', true)
useStore.getState().setCalendarYear(2028)
const cells2028 = monthCells(0, 1, true, useStore.getState().calendarYear)
const jan2028 = cells2028[0].day
// 2028-01-01 是周六，周一起始时 1 号应落在第 5 列（下标 5）
eq(jan2028, null, '2028 年 1 月网格首格是空格（1/1 为周六，周一起始）', true)
eq(exportFileName('pdf', useStore.getState().calendarYear), 'photo-calendar-2028.pdf', '切换后文件名跟着走', true)
useStore.getState().setCalendarYear(2026)
eq(exportFileName('pdf', useStore.getState().calendarYear), 'photo-calendar-2026.pdf', '切回 2026 文件名跟着走', true)

// 没亲手改过年份的人，下次打开跟着当前默认年份走（换年后不会给他旧年份）
useStore.getState().hydrate({ calendarYear: 2026, yearPinned: false })
eq(useStore.getState().calendarYear, DEFAULT_CALENDAR_YEAR, '未手选年份时，重新打开跟随默认年份', true)
// 亲手改过的必须保留
useStore.getState().hydrate({ calendarYear: 2026, yearPinned: true })
eq(useStore.getState().calendarYear, 2026, '手选过 2026 的草稿，重新打开仍是 2026', true)
// 恢复初始状态，别影响后面的渲染检查
useStore.getState().hydrate({ calendarYear: DEFAULT_CALENDAR_YEAR, yearPinned: false })

console.log('\n== 5. 真实渲染产物（SSR 出来的 HTML）==')
{
  const monthData = { photo: null, caption: '', note: '', sticker: null, photoFit: 'cover' as const, photoPos: 'center', bg: null, layout: null }
  const cases = [
    { year: 2026, month: 0 }, // 2026-01-01 周四
    { year: 2026, month: 7 }, // 2026-08-01 周六
    { year: 2028, month: 2 }, // 2028-03-01 周三
    { year: 2028, month: 11 }, // 2028-12-01 周五
  ]
  for (const { year, month } of cases) {
    const html = renderToStaticMarkup(createElement(CalendarPage, {
      month, year, data: monthData, template: templates[0], lang: 'en' as const,
      weekStartsOn: 1, showHolidays: true, ratio: 'a4-portrait' as const,
    }))
    // 星期表头
    const headers = [...html.matchAll(/class="text-\[8px\] font-bold uppercase pb-1"[^>]*>([A-Za-z]{3})</g)].map((m) => m[1])
    // 网格里 1 号前面有几个空格子（空格子渲染成 <div></div>），决定它落在第几列
    const grid = html.slice(html.indexOf('grid grid-cols-7 text-center'))
    const tokens = [...grid.matchAll(/<div><\/div>|<div class="flex flex-col items-center justify-start/g)]
    const firstDayIndex = tokens.findIndex((t) => t[0].includes('flex flex-col'))
    const col = firstDayIndex % 7
    const trueLabel = WEEKDAY[new Date(year, month, 1).getDay()]
    eq(headers.length, 7, `${year}-${MONTH[month]} 星期表头 7 列`)
    ok(headers[col] === trueLabel, `${year}-${MONTH[month]} 渲染后第 1 天落在第 ${col + 1} 列，列头 ${headers[col]}，应等于 ${trueLabel}`)
    ok(html.includes(`>${year}<`), `${year}-${MONTH[month]} 页面上的年份标签 = ${year}`)
    // 该月若含节日，emoji 必须出现
    const h = holidaysFor(year).filter((x) => x.month === month)
    for (const item of h) ok(html.includes(item.emoji), `${year}-${MONTH[month]} 节日 ${item.name} 已渲染`)
    console.log(`    ${year}-${MONTH[month]} 第1天在第 ${col + 1} 列（${headers[col]}），${h.length} 个节日`)
  }
}

console.log('\n== 6. 六款模板默认布局都不许渲染空白页 ==')
{
  const monthData = { photo: null, caption: '', note: '', sticker: null, photoFit: 'cover' as const, photoPos: 'center', bg: null, layout: null }
  for (const tpl of templates) {
    const html = renderToStaticMarkup(createElement(CalendarPage, {
      month: 0, year: 2027, data: monthData, template: tpl, lang: 'en' as const,
      weekStartsOn: 1, showHolidays: true, ratio: 'a4-portrait' as const,
    }))
    const hasDays = html.includes('rounded-full font-medium')
    ok(hasDays, `${tpl.id}（${tpl.name}）默认布局渲染出日期格`)
    console.log(`    ${tpl.id.padEnd(8)} ${tpl.layout.padEnd(12)} ${hasDays ? 'ok' : '空白'}`)
  }
}

console.log(`\n断言合计 ${passed + failed} 项：通过 ${passed}，失败 ${failed}`)
console.log(`${failed === 0 ? '✅ 全部通过' : `❌ ${failed} 项未通过`}`)
process.exit(failed === 0 ? 0 : 1)
