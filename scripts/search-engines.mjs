// Tells search engines that a public page has changed. Bing, Yandex, Naver, Seznam, Yep and Amazon share what they're told (https://www.indexnow.org).
// Google doesn't take part. It finds changes through robots.txt and the sitemap, and in Search Console.
//   node scripts/search-engines.mjs before   run just before publishing: remembers what the live pages look like
//   node scripts/search-engines.mjs after    run just after: tells them which pages changed, if any
// Only pages in sitemap.xml are ever mentioned. That file is written by hand and never has anyone's list in it.
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export const pages = () => [...readFileSync('public/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
export const key = () => readdirSync('public').find(f => /^[0-9a-f]{32}\.txt$/.test(f)).replace('.txt', '')
export const message = changed => ({ host: new URL(changed[0]).host, key: key(), urlList: changed })

// What a page says comes from its HTML. The start page is drawn by app.js, so that counts too.
async function seen(page) {
  const parts = await Promise.all([page, ...(new URL(page).pathname === '/' ? [new URL('app.js', page).href] : [])].map(async f => { const r = await fetch(f, { cache: 'no-store', signal: AbortSignal.timeout(15_000) }); if (!r.ok) throw new Error(`${f} answered ${r.status}`); return r.text() }))
  return createHash('sha256').update(parts.join('\0')).digest('hex')
}
const look = async () => Object.fromEntries(await Promise.all(pages().map(async p => [p, await seen(p).catch(() => null)])))

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [when, notes = 'pages-before.json'] = process.argv.slice(2)
  if (when === 'before') writeFileSync(notes, JSON.stringify(await look()))
  else {
    const before = JSON.parse(readFileSync(notes, 'utf8'))
    let now = await look()
    for (let n = 0; n < 6 && pages().some(p => now[p] === before[p]); n++) { await new Promise(r => setTimeout(r, 5000)); now = await look() } // a new version can take a moment to show up, and not on every page at once
    const changed = pages().filter(p => now[p] && now[p] !== before[p])
    if (!changed.length) console.log('Nothing people see has changed, so there’s nothing to tell')
    else {
      const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(message(changed)), signal: AbortSignal.timeout(20_000) })
      if (![200, 202].includes(res.status)) throw new Error(`IndexNow answered ${res.status}: ${(await res.text()).slice(0, 300)}`)
      console.log(`Told search engines about ${changed.join(', ')} (${res.status})`)
    }
  }
}
