import { wordsIn } from '../../public/linkname.js'

// Links look like /hitschies-assortiment-mix-de-bonbons-a-macher-acidules/pr-C1432835
// No picture or price: they aren't in the link, and Auchan doesn't let other sites read its pages.
export default {
  name: 'Auchan',
  owns: host => /(^|\.)auchan\.fr$/.test(host),
  title(parts) {
    const code = parts.findIndex(p => /^pr-/i.test(p))
    return code > 0 ? wordsIn(parts[code - 1], { codes: true }) : []
  },
}
