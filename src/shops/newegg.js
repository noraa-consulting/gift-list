import { wordsIn } from '../../public/linkname.js'

// Links look like /asus-prime-geforce-rtx-5080-16gb-video-card/p/N82E16814126840, or only /p/0G7-0570-00067
// No price: it isn't in the link, and we found no way for a web page to ask Newegg for it. See “Shops” in DESIGN.md.
export default {
  name: 'Newegg',
  owns: host => /(^|\.)newegg\.(com|ca)$/.test(host),
  title(parts) {
    const before = parts[parts.indexOf('p') - 1] ?? ''
    return /^[a-z]{2}-[a-z]{2}$/i.test(before) ? [] : wordsIn(before, { codes: true }) // "uk-en" is a country, and numbers are often the model
  },
  // No picture: we found no way to work out their address from the item number.
}
