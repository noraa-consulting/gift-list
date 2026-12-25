import { wordsIn } from '../../public/linkname.js'

// Links look like /smartphone-galaxy-a07-128gb-4g-samsung/p/1582404937
export default {
  name: 'Casas Bahia',
  owns: host => /(^|\.)casasbahia\.com\.br$/.test(host),
  title: parts => wordsIn(parts[parts.indexOf('p') - 1] ?? '', { codes: true }),
}
