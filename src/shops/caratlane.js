import { wordsIn } from '../../public/linkname.js'

// Links look like /jewellery/cetra-gold-ring-ur02798-8y0000.html, or /floral-evil-eye-baby-nazarias.html on caratlane.us
// No picture or price: they aren't in the link, and CaratLane turned our questions away, so we couldn't check for another way.
export default {
  name: 'CaratLane',
  owns: host => /(^|\.)caratlane\.(com|us)$/.test(host),
  // The last part is the name, sometimes followed by two codes of the shop's own.
  title(parts) {
    const last = parts.at(-1) ?? ''
    return last.endsWith('.html') ? wordsIn(last.replace(/(-[a-z]{2}\d{5}-[a-z0-9]{6})?\.html$/, '')) : []
  },
}
