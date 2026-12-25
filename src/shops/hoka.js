import { wordsIn } from '../../public/linkname.js'

// Links look like /en/us/mens-everyday-running-gear/clifton-10/1162030.html
// No picture or price: they aren't in the link, and HOKA turned our questions away, so we couldn't check.
export default {
  name: 'HOKA',
  owns: host => /(^|\.)hoka\.com$/.test(host),
  // The name comes before the product number.
  title: parts => /^\d+\.html$/.test(parts.at(-1)) ? wordsIn(parts.at(-2)) : [],
}
