import { wordsIn } from '../../public/linkname.js'
import { asPrice } from './price.js'

const askHost = 'https://www.casadellibro.com'
const pictureHosts = [...'0123456789'].map(n => `https://imagessl${n}.casadellibro.com`)
const bookIn = path => path.match(/^\/libro-[^/]+\/(\d{13})\/\d+\/?$/)?.[1]
// Covers are filed under the book's 13-digit number, which is in the link. Its last digits say where.
const cover = isbn => `${pictureHosts[isbn.at(-1)]}/a/l/t5/${isbn.slice(-2)}/${isbn}.jpg`

// Links look like /libro-el-diario-intimo-del-papa-francisco/9791388522017/18880069
// Casa del Libro lets any web page read a book's page, which lists its details in a block meant for programs.
export default {
  name: 'Casa del Libro',
  owns: host => /(^|\.)casadellibro\.com(\.co)?$/.test(host),
  title: parts => wordsIn(parts.find(p => /^(libro|ebook)-/.test(p))?.replace(/^(libro|ebook)-/, '') ?? ''),
  picture(url) {
    const isbn = bookIn(url.pathname)
    return isbn ? cover(isbn) : ''
  },
  async ask(url) {
    const isbn = bookIn(url.pathname)
    if (!isbn || !/^(www\.)?casadellibro\.com$/.test(url.hostname)) return null // other countries' shops charge other prices
    const res = await fetch(`${askHost}${url.pathname}`, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(6000) })
    if (!res.ok) return null
    const page = await res.text()
    const blocks = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => m[1])
    const book = (blocks.length ? blocks : [page]).flatMap(b => JSON.parse(b)).find(x => x['@type'] === 'Book')
    if (!book) return null
    const offers = [book.workExample ?? []].flat().filter(w => w.isbn === isbn).flatMap(w => w.offers ?? [])
    const prices = new Set(offers.map(o => asPrice(o.Price ?? o.price, o.priceCurrency)))
    return { name: String(book.name ?? '').trim(), picture: cover(isbn), price: prices.size === 1 ? [...prices][0] : '' }
  },
  askHost,
  pictureHost: pictureHosts,
}
