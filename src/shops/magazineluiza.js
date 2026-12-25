import { wordsIn } from '../../public/linkname.js'

// Links look like /air-fryer-mondial-family-afn-40-bi-preto-4l-com-timer/p/228887100/ep/efso/
// No picture or price: they aren’t in the link, and Magazine Luiza doesn’t let other sites read its pages.
export default {
  name: 'Magazine Luiza',
  owns: host => /(^|\.)magazineluiza\.com\.br$/.test(host),
  title(parts) {
    const p = parts.indexOf('p')
    return p > 0 ? wordsIn(parts[p - 1]) : []
  },
}
