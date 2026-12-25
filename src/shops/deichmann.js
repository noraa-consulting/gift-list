import { wordsIn } from '../../public/linkname.js'

// Links look like /de-de/p/nike-air-max-bia-sneaker-schwarz-78639
// No picture or price: the picture's number isn't the one in the link, and Deichmann doesn't let other sites read its pages.
export default {
  name: 'Deichmann',
  owns: host => /(^|\.)deichmann\.com$/.test(host),
  title(parts) {
    const at = parts.indexOf('p')
    return at >= 0 && parts[at + 1] ? wordsIn(parts[at + 1].replace(/-\d+$/, ''), { codes: true }) : []
  },
}
