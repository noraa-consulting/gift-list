import { wordsIn } from '../../public/linkname.js'

// Links look like /producten/product/wi461686/ah-pindakaas-met-stukjes-pinda
// No picture or price: they aren’t in the link, and Albert Heijn doesn’t let other sites read its pages.
export default {
  name: 'Albert Heijn',
  owns: host => /(^|\.)ah\.nl$/.test(host),
  title(parts) {
    const p = parts.indexOf('product')
    return p >= 0 && parts[p + 2] ? wordsIn(parts[p + 2]) : []
  },
}
