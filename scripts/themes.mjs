// Checks every theme in public/themes and writes index.json, the one file the page reads. Runs before the tests and before publishing.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

export const layouts = ['row', 'table', 'hanging', 'centred', 'corner', 'banner', 'side']
const drawings = ['general', 'birthday', 'christmas', 'wedding', 'anniversary']
// Keep docs/themes.md in step with these.
const must = ['bg', 'ink', 'soft', 'line', 'line-strong', 'accent', 'on-accent', 'accent-soft', 'alert', 'alert-soft', 'head-bg', 'head-ink', 'head-soft', 'stage']
const may = ['field', 'stage-r', 'btn-r', 'font', 'display', 'display-w', 'display-ls', 'name-w', 'name-font', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'ribbon', 'ribbon-2', 'ribbon-v', 'band', 'stage-2', 'stage-3', 'stage-4', 'stage-line', 'shelf', 'head-btn', 'head-btn-ink']
const colours = [...must, 'field', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'ribbon', 'ribbon-2', 'ribbon-v', 'stage-2', 'stage-3', 'stage-4', 'stage-line', 'shelf', 'head-btn', 'head-btn-ink']
// Which colours sit on which, and how far apart they must be for people to read them (WCAG 2.2 AA).
export const pairs = [['ink', 'bg', 4.5], ['soft', 'bg', 4.5], ['ink', 'accent-soft', 4.5], ['soft', 'accent-soft', 4.5], ['ink', 'alert-soft', 4.5], ['soft', 'field', 4.5], ['ink', 'field', 4.5], ['accent', 'bg', 4.5], ['accent', 'accent-soft', 4.5], ['accent', 'alert-soft', 4.5],
  ['on-accent', 'accent', 4.5], ['alert', 'alert-soft', 4.5], ['alert', 'bg', 3], ['line-strong', 'bg', 3], ['line-strong', 'field', 3], ['head-ink', 'head-bg', 4.5], ['head-soft', 'head-bg', 4.5], ['head-btn-ink', 'head-btn', 4.5]]
const light = hex => { const h = hex.length === 4 ? hex.replace(/[^#]/g, '$&$&') : hex, [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * r + .7152 * g + .0722 * b }
export const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + .05) / (y + .05) }

const slug = /^[a-z0-9]+(-[a-z0-9]+)*$/, day = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/
export function problemsWith(id, t, occasions, dir) {
  const bad = [], say = m => bad.push(`${id}: ${m}`), s = t.style ?? {}
  if (!slug.test(id) || id.length > 40) say('the folder name may only have small letters, numbers and hyphens, up to 40')
  if (typeof t.name !== 'string' || !t.name.trim() || t.name.length > 30) say('"name" is what people see. It needs 1 to 30 letters')
  if (!occasions.some(o => o.id === t.occasion)) say(`"occasion" has to be one of: ${occasions.map(o => o.id).join(', ')}`)
  if (!layouts.includes(t.layout)) say(`"layout" has to be one of: ${layouts.join(', ')}`)
  if (!t.from !== !t.until || [t.from, t.until].some(d => d && !day.test(d))) say('"from" and "until" go together, and look like "11-15"')
  for (const k of Object.keys(t)) if (!['name', 'occasion', 'layout', 'art', 'style', 'from', 'until', 'retired'].includes(k)) say(`"${k}" isn't a setting`)
  for (const k of must) if (!s[k]) say(`"style" is missing "${k}"`)
  for (const [k, v] of Object.entries(s)) {
    if (!must.includes(k) && !may.includes(k)) say(`"${k}" isn't a style setting`)
    else if (colours.includes(k) ? !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v) : !/^[\w\s"'.,()%-]{1,200}$/.test(v)) say(`"${k}" can't be "${v}"${colours.includes(k) ? '. Colours look like #1b2260' : ''}`)
  }
  if (!bad.length) {
    const get = k => s[k] ?? { field: s.bg, 'head-btn': s.accent, 'head-btn-ink': s['on-accent'] }[k]
    for (const [a, b, least] of pairs) { const r = contrast(get(a), get(b)); if (r < least) say(`"${a}" (${get(a)}) is too hard to see on "${b}" (${get(b)}): ${r.toFixed(1)}, and it needs ${least}`) }
  }
  if (typeof t.art === 'string') { if (!drawings.includes(t.art)) say(`"art" has to name one of ours (${drawings.join(', ')}) or list your own pictures`); if (['banner', 'side'].includes(t.layout)) say(`"${t.layout}" is for themes with their own pictures`) }
  else {
    const { header, icon, papers, bow } = t.art ?? {}
    if (!header || !icon || !Array.isArray(papers) || papers.length < 2 || papers.length > 8) return [...bad, `${id}: "art" needs "header", "icon", and 2 to 8 "papers"`]
    if (!['banner', 'side'].includes(t.layout)) say('a theme with its own pictures uses the layout "banner" or "side"')
    for (const f of new Set([header, icon, ...papers, ...(bow ? [bow] : [])])) {
      if (!/^[a-z0-9-]+\.(svg|webp|png|jpg)$/.test(f)) { say(`picture names look like header.svg, not "${f}"`); continue }
      let size
      try { size = statSync(join(dir, id, f)).size } catch { say(`the picture ${f} isn't in the folder`); continue }
      if (size > 150_000) say(`${f} is too big (${Math.round(size / 1000)} KB). Keep each picture under 150 KB`)
      if (f.endsWith('.svg') && /<script|<foreignObject|\bon\w+=|(href|src)="(?!#)|url\((?!["']?#)|@import/i.test(readFileSync(join(dir, id, f), 'utf8'))) say(`${f} has something in it that isn't drawing. Export it as a plain SVG`)
    }
  }
  return bad
}

export function build(dir = 'public/themes') {
  const occasions = JSON.parse(readFileSync(join(dir, 'occasions.json'), 'utf8')), problems = [], themes = []
  for (const f of readdirSync(dir, { withFileTypes: true }).filter(f => f.isDirectory()).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    let t
    try { t = JSON.parse(readFileSync(join(dir, f.name, 'theme.json'), 'utf8')) } catch (err) { problems.push(`${f.name}: theme.json can't be read (${err.message})`); continue }
    problems.push(...problemsWith(f.name, t, occasions, dir)); themes.push({ id: f.name, ...t })
  }
  for (const o of occasions) {
    const standard = themes.find(t => t.id === o.standard)
    if (!slug.test(o.id) || o.id.length > 20 || !o.label) problems.push(`occasions.json: "${o.id}" needs a short name and a label`)
    if (standard?.occasion !== o.id || standard.from || standard.retired) problems.push(`occasions.json: the standard theme for ${o.id} has to be one of its own that's always available`)
  }
  return { problems, index: `${JSON.stringify({ occasions, themes })}\n`, files: themes.flatMap(t => (t.art && typeof t.art === 'object' ? [...new Set([t.art.header, t.art.icon, ...t.art.papers, t.art.bow].filter(Boolean))].map(f => `${t.id}/${f}`) : [])) }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { problems, index } = build()
  if (problems.length) { console.error(`Some themes need fixing:\n${problems.map(p => `- ${p}`).join('\n')}`); process.exit(1) }
  writeFileSync('public/themes/index.json', index)
  console.log(`${JSON.parse(index).themes.length} themes are ready`)
}
