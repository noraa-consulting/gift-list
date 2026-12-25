// Works out a gift's name, and where its picture is, from its shop link.
// What's special about each shop lives in src/shops/. This file only knows the general rules.

// Finds the link in pasted text. Shopping apps often share "Look at this! https://…".
export function tidyLink(text) {
  const t = text.trim()
  const found = t.match(/https?:\/\/\S+/i)?.[0]
  if (found) return found
  return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(t) ? `https://${t}` : t
}

const markers = new Set(['p', 'pd', 'ip', 'product', 'products', 'item', 'itm', 'listing'])
const isCode = w => /^\d{5,}$/.test(w) || (/\d/.test(w) && /[a-z]/i.test(w) && w.length >= 8) || /^[a-z]\d{4,}$/i.test(w)

export function wordsIn(part, { codes = false } = {}) {
  const words = part.replace(/\.(html?|aspx?|php|p|prd|jsp)$/i, '').split(/[-_+\s,]+/).filter(w => w && (codes || !isCode(w)))
  // "men-s-socks" was "men's socks"
  return words.reduce((out, w) => { if (/^s$/i.test(w) && out.length) out[out.length - 1] += '’s'; else out.push(w); return out }, [])
}
const letters = words => words.filter(w => /\p{L}{2}/u.test(w)).length

// For shops we know nothing about: the words after something like "product", or failing that the end of the link.
function likelyTitle(parts) {
  const mark = parts.findLastIndex(p => markers.has(p.toLowerCase()))
  const tries = [...(mark >= 0 ? parts.slice(mark + 1, mark + 3).map(p => [p, 1]) : []), ...parts.slice(-2).reverse().map(p => [p, 2])]
  for (const [part, enough] of tries) {
    const words = markers.has(part.toLowerCase()) ? [] : wordsIn(part)
    if (letters(words) >= enough) return words
  }
  return []
}

// The shops are handed in, so new ones can be added, or made up for a test, without touching this file.
export function linkReader(shops) {
  function read(link) {
    const url = new URL(link)
    if (!/^https?:$/.test(url.protocol)) throw new Error('not a web link')
    const shop = shops.find(s => s.owns(url.hostname)) ?? {}
    return { shop, url: shop.open?.(url) ?? url }
  }
  const shopOf = picture => shops.find(s => [s.pictureHost ?? []].flat().some(h => picture.startsWith(`${h}/`)))
  return {
    nameFromLink(link) {
      try {
        const { shop, url } = read(link)
        // Tracking pieces such as "ref=sr_1_1", and languages ("/-/es/"), are never part of a name
        const parts = url.pathname.split('/').map(decodeURIComponent).filter((p, i, all) => p && all[i - 1] !== '-' && !/[=;&]/.test(p) && !/^ref([-_.]|$)/i.test(p))
        const words = (shop.title ?? likelyTitle)(parts)
        if (!letters(words)) return ''
        let name = ''
        for (const w of words) { if (name.length + w.length > 100) break; name += (name && ' ') + w }
        return name.charAt(0).toUpperCase() + name.slice(1)
      } catch { return '' }
    },
    // Most pictures come from the link. A few are addresses the shop gave when the gift was added, which must be the shop's own.
    pictureOf(gift) { return this.pictureUrl(gift.url) || (gift.picture && shops.some(s => s.ask && [s.pictureHost ?? []].flat().some(h => gift.picture.startsWith(`${h}/`))) ? gift.picture : '') },
    anonymous: picture => !!shopOf(picture)?.anonymous,
    knows(link) { try { return !!read(link).shop.name } catch { return false } },
    withPictures: shops.filter(s => s.pictureHost).map(s => s.name),
    canAsk(link) { try { return !!read(link).shop.ask } catch { return false } },
    // What the shop itself says about the product, { name, picture, price }, or null. Anything it left out is ''.
    async askShop(link) {
      try { const { shop, url } = read(link), said = await shop.ask?.(url); return said ? { name: '', picture: '', price: '', ...said } : null } catch (err) { console.warn('The shop didn’t answer:', err); return null }
    },
    // The shop's advice when it has pictures but this link doesn't lead to one, or ''.
    pictureTip(link) {
      try { const { shop, url } = read(link); return shop.picture && !shop.picture(url) ? shop.pictureTip ?? '' : '' } catch { return '' }
    },
    pictureUrl(link) {
      try { const { shop, url } = read(link); return shop.picture?.(url) ?? '' } catch { return '' }
    },
  }
}
