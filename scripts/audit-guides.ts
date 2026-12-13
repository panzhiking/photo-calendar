import { guides } from '../src/data'

for (const g of guides) {
  const words = (o: any) =>
    [o.h1, o.intro, ...o.sections.flatMap((s: any) => [s.h, ...s.p]), ...o.faq.flatMap((f: any) => [f.q, f.a])].join(' ')
  const en = words(g.en)
  const zh = words(g.zh)
  console.log(
    g.path.padEnd(28),
    'EN',
    String(en.split(/\s+/).length).padStart(4),
    '词 | ZH',
    String(zh.length).padStart(4),
    '字 | H2',
    g.en.sections.length,
    '| FAQ',
    g.en.faq.length,
  )
  console.log('   EN H1:', g.en.h1)
  console.log('   ZH H1:', g.zh.h1)
}
