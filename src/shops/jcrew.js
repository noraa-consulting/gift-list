import { wordsIn } from '../../public/linkname.js'

// Links look like /p/womens/categories/clothing/sweaters/pullovers/cashmere-high-v-neck-sweater/CP466
// No picture or price: they aren’t in the link, and J.Crew doesn’t let other sites read its pages.
export default {
  name: 'J.Crew',
  owns: host => /(^|\.)jcrew\.com$/.test(host),
  title(parts) {
    return parts.includes('p') || parts.includes('m') ? wordsIn(parts.at(-2)) : []
  },
}
