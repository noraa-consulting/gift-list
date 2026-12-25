import { wordsIn } from '../../public/linkname.js'

// Links look like /US/en_US/clothing/men/jeans/501-original-fit-mens-jeans/p/005010193
// No picture or price: they aren't in the link, and Levi’s answers other sites with a check for robots or an error.
export default {
  name: 'Levi’s',
  owns: host => /(^|\.)levi\.com$/.test(host),
  // The name comes before "/p/".
  title(parts) {
    const at = parts.indexOf('p')
    return at > 0 ? wordsIn(parts[at - 1]) : []
  },
}
