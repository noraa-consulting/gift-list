import { wordsIn } from '../../public/linkname.js'

// Links look like /vacuum-cleaners/cordless/v8/silver-nickel: the kind of thing, then the product and its colour
// No picture or price: they aren't in the link, and Dyson doesn't let other sites read its pages.
export default {
  name: 'Dyson',
  owns: host => /(^|\.)dyson\.com$/.test(host),
  title(parts) {
    const words = parts.slice(2).flatMap(p => wordsIn(p, { codes: true }))
    return words.length ? ['Dyson', ...words] : []
  },
}
