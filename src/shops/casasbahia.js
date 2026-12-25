import { wordsIn } from '../../public/linkname.js'

// Links look like /smartphone-galaxy-a07-128gb-4g-samsung/p/1582404937
// No picture or price: they aren't in the link, and we found no way for a web page to ask Casas Bahia for them. See “Shops” in DESIGN.md.
export default {
  name: 'Casas Bahia',
  owns: host => /(^|\.)casasbahia\.com\.br$/.test(host),
  title: parts => wordsIn(parts[parts.indexOf('p') - 1] ?? '', { codes: true }),
}
