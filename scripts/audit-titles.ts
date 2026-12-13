import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const dist = join(process.cwd(), 'dist')
const pages: { path: string; title: string; h1: string }[] = []

const walk = (dir: string) => {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) walk(full)
    else if (name === 'index.html') {
      const html = readFileSync(full, 'utf8')
      const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '(无)'
      const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() ?? '(无)'
      pages.push({ path: full.replace(dist, '').replace(/index\.html$/, ''), title, h1 })
    }
  }
}
walk(dist)

console.log(`共 ${pages.length} 页\n`)
for (const p of pages.sort((a, b) => a.path.localeCompare(b.path))) {
  console.log(p.path.padEnd(34), '|', p.title)
}

const dup = (key: 'title' | 'h1') => {
  const map = new Map<string, string[]>()
  for (const p of pages) map.set(p[key], [...(map.get(p[key]) ?? []), p.path])
  return [...map.entries()].filter(([, v]) => v.length > 1)
}
const dt = dup('title')
const dh = dup('h1')
console.log(`\n重复 title: ${dt.length === 0 ? '无' : JSON.stringify(dt)}`)
console.log(`重复 H1: ${dh.length === 0 ? '无' : JSON.stringify(dh)}`)

// 抢词检查：哪些页面标题以核心词开头
const heads = pages.filter((p) => !p.path.startsWith('/zh')).map((p) => p.title.toLowerCase())
for (const kw of ['photo calendar 2027', 'photo calendar maker', 'printable photo calendar', 'photo calendar template']) {
  const hit = heads.filter((t) => t.includes(kw))
  console.log(`\n含 "${kw}" 的英文标题 ${hit.length} 个:`)
  hit.forEach((h) => console.log('   -', h))
}
