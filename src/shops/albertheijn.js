import { wordsIn } from '../../public/linkname.js'

// Links look like /producten/product/wi461686/ah-pindakaas-met-stukjes-pinda
// No picture or price: they aren’t in the link, and Albert Heijn turned our questions away, so we couldn’t check for another way.
export default {
  name: 'Albert Heijn',
  owns: host => /(^|\.)ah\.nl$/.test(host),
  title(parts) {
    const p = parts.indexOf('product')
    return p >= 0 && parts[p + 2] ? wordsIn(parts[p + 2]) : []
  },
}
