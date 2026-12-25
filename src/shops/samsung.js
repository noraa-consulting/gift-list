import { wordsIn } from '../../public/linkname.js'

const askHost = 'https://searchapi.samsung.com', pictureHost = 'https://images.samsung.com'

// Links look like /us/mobile-accessories/1-8m-cable-3a-black-sku-ep-dx310jbegus/ or /uk/smartphones/galaxy-a/galaxy-a37-5g-awesome-white-256gb-sm-a376bzwgeub/
// Samsung lets any web page ask about a model, by the code at the end of the link.
// No price: it isn't in the link, and the answer Samsung gives any web page has none in it.
export default {
  name: 'Samsung',
  owns: host => /(^|\.)samsung\.com$/.test(host),
  title(parts) {
    const name = (parts.at(-1) === 'buy' ? parts.at(-2) : parts.at(-1)) ?? ''
    return wordsIn(name.replace(/-(sku-[\w-]+|sm-[a-z0-9]+)$/i, ''), { codes: true })
  },
  async ask(url) {
    const country = url.pathname.match(/^\/([a-z]{2})\//)?.[1]
    const code = url.pathname.match(/-(?:sku-([a-z0-9-]+)|(sm-[a-z0-9]+))\/?$/i)
    const model = (code?.[1] ?? code?.[2])?.toUpperCase().replace(/-ZA$/, '/ZA') // a slash in a code is a dash in the link
    if (!country || !model) return null
    const res = await fetch(`${askHost}/v6/front/b2c/product/card/detail/global?siteCode=${country}&modelList=${encodeURIComponent(model)}&saleSkuYN=N&onlyRequestSkuYN=Y&commonCodeYN=N`, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(6000) })
    if (!res.ok) return null
    const found = (await res.json()).response?.resultData?.productList?.flatMap(p => p.modelList ?? []).find(m => m.modelCode === model)
    if (!found) return null
    const picture = found.largeUrl ? new URL(found.largeUrl, pictureHost) : null
    return { name: String(found.displayName ?? '').trim(), picture: picture?.origin === pictureHost ? `${picture.href}?$650_519_PNG$` : '', price: '' }
  },
  askHost,
  pictureHost,
  anonymous: true,
}
