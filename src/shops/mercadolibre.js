import { wordsIn } from '../../public/linkname.js'

// Links look like /samsung-galaxy-z-flip-7/p/MLA53230491, or /MLA-1396584812-auriculares-bluetooth-_JM for one seller's own
// No picture or price: they aren't in the link, and we found no way for a web page to ask Mercado Libre for them. See “Shops” in DESIGN.md.
export default {
  name: 'Mercado Libre',
  owns: host => /(^|\.)(mercadolibre\.(com|cl|co\.cr|com\.(ar|bo|co|do|ec|gt|hn|mx|ni|pa|pe|py|sv|uy|ve))|mercadolivre\.com\.br)$/.test(host),
  title(parts) {
    const own = parts.map(p => p.match(/^ML[A-Z]-?\d+-(.+)-_JM$/)?.[1]).find(Boolean)
    return wordsIn(own ?? parts[parts.findIndex(p => /^u?p$/.test(p)) - 1] ?? '', { codes: true }) // numbers here are sizes and models
  },
}
