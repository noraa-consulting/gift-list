import { wordsIn } from '../../public/linkname.js'

// Links look like /samsung-smart-tv-50-quot-crystal-uhd-4k/p/1572256616
export default {
  name: 'Ponto',
  owns: host => /(^|\.)pontofrio\.com\.br$/.test(host),
  title(parts) {
    const name = parts[parts.indexOf('p') - 1] ?? ''
    return wordsIn(name.replace(/(\d)-quot(?=-|$)/g, '$1”'), { codes: true }) // "50-quot" was 50", a size in inches
  },
  // No pictures or prices: the link has neither, and Ponto doesn't let other sites read its pages.
}
