import { wordsIn } from '../../public/linkname.js'

// Links look like /tshirts/roadster/roadster-men-navy-blue-solid-t-shirt/2275366/buy
// No picture or price: they aren't in the link, and we found no way for a web page to ask Myntra for them. See “Shops” in DESIGN.md.
export default {
  name: 'Myntra',
  owns: host => /(^|\.)myntra\.com$/.test(host),
  title: parts => wordsIn(parts[parts.findIndex(p => /^\d{5,}$/.test(p)) - 1] ?? '', { codes: true }),
}
