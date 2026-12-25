// What chat apps show when someone sends a link: a page and a picture for each theme. Run `npm run previews` after adding or changing one.
// The part of a link after the # never leaves people's devices, so a chat app can't know which list it's for. It's told only the theme,
// which is the page's address: /christmas-snow. That page is index.html with other words for chat apps. Nothing here may come from a list.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { HOME } from '../public/where.js'
import { contrast } from './themes.mjs'

const titles = { general: 'Gift list', birthday: 'Birthday gift list', christmas: 'Christmas gift list', wedding: 'Wedding gift list', anniversary: 'Anniversary gift list' }
const taken = ['themes', 'previews', 'vendor', 'api', 'index', 'nerds', 'how-it-works'] // addresses that already mean something
const read = f => readFileSync(f, 'utf8'), all = () => JSON.parse(read('public/themes/index.json'))
const titleOf = t => titles[t.occasion] ?? `${all().occasions.find(o => o.id === t.occasion).label} gift list`

export function made() {
  const page = read('public/index.html'), files = {}, { themes } = all()
  const swap = (text, from, to) => { if (text.split(from).length !== 2) throw new Error(`index.html has changed. Update this script: ${from}`); return text.replace(from, () => to) }
  for (const t of themes) {
    if (taken.includes(t.id)) throw new Error(`A theme can't be called ${t.id}`)
    if (t.id === 'general') continue // that's index.html itself
    let own = swap(page, '<meta property="og:title" content="Gift list">', `<meta property="og:title" content="${titleOf(t)}">`)
    own = swap(own, 'og:image:alt" content="Gift list, beside three wrapped presents"', `og:image:alt" content="${titleOf(t)}, beside three wrapped presents"`)
    own = swap(own, `${HOME}/previews/general.png`, `${HOME}/previews/${t.id}.png`)
    own = swap(own, '<meta name="viewport"', '<!-- Made from index.html by `npm run previews`. Change that instead. -->\n<meta name="robots" content="noindex">\n<meta name="viewport"')
    files[`public/${t.id}.html`] = own
  }
  const mark = '# Each theme’s own page, from `npm run previews`\n', rules = read('public/_headers')
  if (!rules.includes(mark)) throw new Error('_headers has changed. Update this script')
  files['public/_headers'] = rules.split(mark)[0] + mark + Object.keys(files).map(f => `${f.slice(6, -5)}\n  Cache-Control: no-store\n`).join('')
  return files
}
export const pictures = () => all().themes.map(t => `${t.id}.png`)

const scene = t => `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/style.css"><style>
  body{width:1200px;height:630px;margin:0;overflow:hidden;position:relative;background:var(--back)!important}
  h1{position:absolute;left:80px;top:var(--up,0px);height:630px;width:520px;display:flex;align-items:center;margin:0;color:var(--words)!important;font:var(--display-w,700) 90px/1.08 var(--display,var(--font));letter-spacing:var(--display-ls,0)}
  #presents>svg{position:absolute;overflow:visible}
  .art{position:absolute!important;left:0;width:1200px;height:250px;max-width:none;object-fit:cover}
</style><body><svg id="sprite" width="0" height="0"></svg><div id="art"></div><div id="presents"></div><h1></h1></body>`

// The words have to be easy to read against everything really behind them (WCAG 2.2 AA asks 3 for words this big; we ask 4.5).
async function worst(tab, words) {
  const boxes = await tab.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('h1')); return [...r.getClientRects()].map(b => ({ x: Math.floor(b.x), y: Math.floor(b.y), width: Math.ceil(b.width), height: Math.ceil(b.height) })) })
  await tab.evaluate(() => { document.querySelector('h1').style.visibility = 'hidden' })
  const seen = new Set()
  for (const clip of boxes) {
    const shot = (await tab.screenshot({ clip })).toString('base64')
    for (const c of await tab.evaluate(async shot => { const i = new Image(); i.src = `data:image/png;base64,${shot}`; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); const d = c.getImageData(0, 0, i.width, i.height).data, out = new Set(); for (let n = 0; n < d.length; n += 4) out.add(`#${[d[n], d[n + 1], d[n + 2]].map(v => v.toString(16).padStart(2, '0')).join('')}`); return [...out] }, shot)) seen.add(c)
  }
  await tab.evaluate(() => { document.querySelector('h1').style.visibility = '' })
  return Math.min(...[...seen].map(c => contrast(c, words)))
}

// With `keep` off, it only checks, for the accessibility test.
export async function draw({ keep = true } = {}) {
  const { openBrowser, cleanUp } = await import('../test/site.mjs')
  const types = { js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' }
  try {
    const tab = await (await openBrowser()).newPage({ viewport: { width: 1200, height: 630 } })
    await tab.route('**/*', r => { const { pathname } = new URL(r.request().url()); return r.fulfill(pathname === '/' ? { contentType: 'text/html', body: scene() } : { contentType: types[pathname.split('.').pop()], body: readFileSync(join('public', pathname)) }) })
    if (keep) rmSync('public/previews', { recursive: true, force: true }); mkdirSync('public/previews', { recursive: true })
    const results = []
    for (const t of all().themes) {
      const pale = contrast(t.style['head-bg'], '#ffffff') < 1.4 // too close to the white of a chat, so use the theme's strongest colour
      await tab.goto('http://localhost/')
      await tab.evaluate(async ({ t, title, back, words, big }) => {
        const { sprite } = await import('/art.js'), { headerArt, wear, wrapped } = await import('/themes.js'), $ = s => document.querySelector(s)
        $('#sprite').innerHTML = sprite; wear(t); document.body.style.setProperty('--back', back); document.body.style.setProperty('--words', words); $('h1').textContent = title.replace('gift list', 'gift\u00a0list')
        if (['banner', 'hanging'].includes(t.layout)) { $('#art').innerHTML = headerArt(t); $('.art').style[t.layout === 'hanging' ? 'top' : 'bottom'] = 0; $('h1').style.setProperty('--up', t.layout === 'hanging' ? '60px' : '-100px') }
        const place = (i, shape, x, y, size) => { const e = document.createElement('div'); e.innerHTML = wrapped(t, i, shape, 2); const s = e.firstChild; Object.assign(s.style, { left: `${x}px`, top: `${y}px`, width: `${size}px`, height: `${size}px` }); $('#presents').append(s) }
        const [x, y] = [620, t.layout === 'hanging' ? 185 : 150]
        place(2, 2, x + 175, y - 70, 480); place(big, 0, x - 60, y + 20, 430); place(1, 1, x + 215, y + 170, 290)
        await Promise.all([...document.images].map(i => i.decode())); await document.fonts.ready
      }, { t, title: titleOf(t), big: pale ? 3 : 0, back: t.style[pale ? 'accent' : 'head-bg'], words: t.style[pale ? 'on-accent' : 'head-ink'] })
      await tab.waitForTimeout(150)
      const least = await worst(tab, t.style[pale ? 'on-accent' : 'head-ink'])
      results.push([t.id, least])
      if (least < 4.5) { if (keep) throw new Error(`${t.id}: the words in its preview are too hard to read (${least.toFixed(1)}, and they need 4.5)`); continue }
      if (keep) await tab.screenshot({ path: `public/previews/${t.id}.png` })
    }
    if (!keep) return results
    // What Apple's devices use for the site's icon. They ignore the one in the page, which is a drawing in code.
    await tab.setViewportSize({ width: 180, height: 180 }); await tab.goto('http://localhost/')
    await tab.evaluate(async () => { const { icon, wear } = await import('/themes.js'), t = { id: 'general', layout: 'row', art: 'general', style: {} }; wear(t); document.body.innerHTML = icon(t); document.body.style.cssText = 'width:180px;height:180px;background:#eaf0f1!important'; Object.assign(document.querySelector('svg').style, { width: '180px', height: '180px', display: 'block' }) })
    await tab.screenshot({ path: 'public/previews/icon.png' })
    return results
  } finally { if (keep) await cleanUp() }
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  if (!process.argv.includes('--pages')) for (const [id, least] of await draw()) console.log(`${id}: words ${least.toFixed(1)} to 1`)
  for (const [f, text] of Object.entries(made())) writeFileSync(f, text)
  console.log(`Made previews for ${pictures().length} themes`); process.exit(0)
}
