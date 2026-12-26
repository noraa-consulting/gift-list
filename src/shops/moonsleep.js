import { asPrice } from './price.js'
import { read } from './page.js'

const www = 'https://www.moonsleep.co'

// It sells one pillow, at /moonspoon, and keeps its pictures on its own site.
// Each version has its own link, such as /moonspoon?color=sea-glass, and they don't all cost the same. So a plain link gets no price.
export default {
  name: 'MoonSleep',
  owns: host => /^(www\.)?moonsleep\.co$/.test(host),
  async ask(url) {
    if (!/^\/moonspoon\/?$/.test(url.pathname)) return null
    const res = await fetch(`${www}/moonspoon`, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(8000) }) // only the www address may be read
    if (!res.ok) return null
    const html = await res.text(), said = read(html, www)
    const all = [...html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1])).find(x => x['@type'] === 'ProductGroup')?.hasVariant ?? []
    const one = all.find(v => { // the one whose colour and material are all in the link
      const its = [...new URL(v.offers?.url ?? www).searchParams]
      return its.length && its.every(([k, x]) => url.searchParams.get(k) === x)
    })
    return one ? { name: one.name, picture: [one.image].flat().find(p => p?.startsWith(`${www}/`)) ?? said.picture, price: asPrice(one.offers?.price, one.offers?.priceCurrency) } : said
  },
  askHost: www,
  pictureHost: www,
  anonymous: true,
}
