import { wordsIn } from '../../public/linkname.js'

// Links look like /clear-acrylic-insertable-tumblers-kit-12-ct--a2-13979093.fltr: the name, then the product's number.
// No picture or price: they aren't in the link, and Oriental Trading turned our questions away, so we couldn't check for another way.
export default {
  name: 'Oriental Trading',
  owns: host => /(^|\.)orientaltrading\.com$/.test(host),
  title: parts => wordsIn(parts.at(-1)?.split(/-+a2-/)[0] ?? ''),
}
