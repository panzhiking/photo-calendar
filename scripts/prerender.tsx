import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import React from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import App, { routes } from '../src/App'
import { SITE } from '../site.config'
import { SITE_YEAR } from '../src/year'
import { getGuide } from '../src/data'
import { getStory } from '../src/templateContent'
import { toolFaq, type QA } from '../src/faqs'
import { useStore } from '../src/store'
import type { Lang } from '../src/i18n'

const root = process.cwd()
const dist = join(root, 'dist')
const template = readFileSync(join(dist, 'index.html'), 'utf8')

function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: `Photo Calendar ${SITE_YEAR}`,
  applicationCategory: 'DesignApplication',
  operatingSystem: 'Any (Web Browser)',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  description: `Create a personalized ${SITE_YEAR} photo calendar online. Upload your photos, apply templates, and download a printable PDF or PNG for free.`,
}

// FAQ 结构化数据必须和页面上用户能看到的问答一字对应。
// 所以这里不做「一份通用 FAQ 贴满全站」，而是按路径取出该页真正渲染的那几条。
function faqForPath(path: string, lang: Lang): QA[] | null {
  const clean = path.replace(/\/$/, '') || '/'

  const guide = clean.match(/^(?:\/zh)?\/guides\/([^/]+)$/)
  if (guide) {
    const g = getGuide(guide[1])
    if (g) return (lang === 'zh' ? g.zh : g.en).faq.map((f) => [f.q, f.a])
  }

  if (clean === '/photo-calendar-maker' || clean === '/zh/photo-calendar-maker') return toolFaq('maker', lang)
  if (clean === '/printable-photo-calendar' || clean === '/zh/printable-photo-calendar') return toolFaq('printable', lang)

  const tpl = clean.match(/^(?:\/zh)?\/templates\/([^/]+)$/)
  if (tpl) {
    const story = getStory(tpl[1])
    if (story) return (lang === 'zh' ? story.zh : story.en).faq.map((f) => [f.q, f.a])
  }

  return null
}

const faqPageLd = (faqs: QA[], path: string) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(([q, a]) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
  about: `${SITE.baseUrl}${path}`,
})

function buildHtml(path: string, meta: (typeof routes)[number]) {
  ;(globalThis as { __PCAL_LANG__?: Lang }).__PCAL_LANG__ = meta.lang
  useStore.getState().setLang(meta.lang)
  const appHtml = renderToString(
    React.createElement(StaticRouter, { location: path }, React.createElement(App))
  )
  const langAttr = meta.lang === 'zh' ? 'zh-CN' : 'en'
  const canonical = `${SITE.baseUrl}${path}`
  const altPath = meta.lang === 'zh' ? (path.replace(/^\/zh/, '') || '/') : `/zh${path === '/' ? '' : path}`
  const altCanonical = `${SITE.baseUrl}${altPath.replace(/\/$/, '') || ''}${altPath === '/' ? '/' : '/'}`
  const faqs = faqForPath(path, meta.lang)
  const ld = faqs && faqs.length ? [jsonLd, faqPageLd(faqs, path)] : [jsonLd]

  let html = template
  html = html.replace('<html lang="en">', `<html lang="${langAttr}">`)
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`)
  html = html.replace(/<meta name="description" content="[\s\S]*?"\s*\/>/, `<meta name="description" content="${escapeHtml(meta.desc)}" />`)

  const headExtra = [
    `<link rel="canonical" href="${canonical}" />`,
    ...(meta.noindex ? [`<meta name="robots" content="noindex, nofollow" />`] : []),
    `<link rel="alternate" hreflang="${langAttr}" href="${canonical}" />`,
    `<link rel="alternate" hreflang="${meta.lang === 'zh' ? 'en' : 'zh-CN'}" href="${altCanonical}" />`,
    `<link rel="alternate" hreflang="x-default" href="${SITE.baseUrl}${meta.lang === 'zh' ? altPath : path}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.desc)}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE.name}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.desc)}" />`,
    `<meta name="keywords" content="photo calendar ${SITE_YEAR}, ${SITE_YEAR} calendar, photo calendar maker, printable calendar, custom photo calendar" />`,
    `<script type="application/ld+json">${JSON.stringify(ld)}</script>`,
  ].join('\n    ')

  html = html.replace('</head>', `    ${headExtra}\n  </head>`)
  html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)
  return html
}

let count = 0
for (const meta of routes) {
  const html = buildHtml(meta.path, meta)
  const target = join(dist, meta.path.replace(/^\//, ''), 'index.html')
  const dir = dirname(target)
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
  writeFileSync(target, html, 'utf8')
  if (meta.path === '/') writeFileSync(join(dist, 'index.html'), html, 'utf8')
  count++
  console.log(`  prerendered ${meta.path}`)
}

// hreflang 互指：每个网址都同时列出 en 与 zh-CN，中英各写一遍指向对方。
// 按英文路径去重，避免同一对语言在 sitemap 里出现两次。
const pairs = new Map<string, { enPath: string; zhPath: string }>()
for (const r of routes) {
  if (r.lang !== 'en' || r.noindex) continue
  const enPath = r.path
  const zhPath = `/zh${r.path === '/' ? '/' : r.path}`
  pairs.set(enPath, { enPath, zhPath })
}
const urlEntries = [...pairs.values()].flatMap(({ enPath, zhPath }) => [
  `  <url><loc>${SITE.baseUrl}${enPath}</loc><xhtml:link rel="alternate" hreflang="en" href="${SITE.baseUrl}${enPath}"/><xhtml:link rel="alternate" hreflang="zh-CN" href="${SITE.baseUrl}${zhPath}"/><xhtml:link rel="alternate" hreflang="x-default" href="${SITE.baseUrl}${enPath}"/><changefreq>weekly</changefreq><priority>${enPath === '/' ? '1.0' : '0.8'}</priority></url>`,
  `  <url><loc>${SITE.baseUrl}${zhPath}</loc><xhtml:link rel="alternate" hreflang="en" href="${SITE.baseUrl}${enPath}"/><xhtml:link rel="alternate" hreflang="zh-CN" href="${SITE.baseUrl}${zhPath}"/><xhtml:link rel="alternate" hreflang="x-default" href="${SITE.baseUrl}${enPath}"/><changefreq>weekly</changefreq><priority>0.8</priority></url>`,
])

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries.join('\n')}
</urlset>
`
writeFileSync(join(dist, 'sitemap.xml'), sitemap, 'utf8')

const robots = `User-agent: *
Allow: /

Sitemap: ${SITE.baseUrl}/sitemap.xml
`
writeFileSync(join(dist, 'robots.txt'), robots, 'utf8')

console.log(`\nDone: ${count} pages prerendered, sitemap.xml and robots.txt written.`)
console.log(`hreflang pairs: ${pairs.size}`)
