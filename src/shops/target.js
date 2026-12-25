import { wordsIn } from '../../public/linkname.js'

// Links look like /p/men-39-s-socks-goodfellow-38-co-8482/-/A-12345678
// No price: it isn't in the link, and we found no way for a web page to ask Target for it. See “Shops” in DESIGN.md.
export default {
  name: 'Target',
  owns: host => /(^|\.)target\.com$/.test(host),
  title(parts) {
    let name = parts[parts.findIndex(p => p.toLowerCase() === 'p') + 1] ?? ''
    if (/^A-\d+$/i.test(name)) return []
    // Target writes some symbols as their code numbers: 39 is an apostrophe, 38 is "&" and 8482 is ™.
    if (/-8482(-|$)/.test(name)) name = name.replace(/-8482(?=-|$)/g, '').replace(/([a-z])-38-(?=[a-z])/g, '$1-&-')
    name = name.replace(/([a-z])-39-(s|t|re|ll|ve|d|m)(?=-|$)/g, '$1’$2').replace(/(^|-)(\d+)-(\d)-(?=fl-oz)/g, '$1$2.$3-')
    return wordsIn(name, { codes: true }) // numbers here are part of the name, such as a Lego set's
  },
  // No picture: Target gives each one a random name that isn't in the link, and doesn't let other sites read its pages.
}
