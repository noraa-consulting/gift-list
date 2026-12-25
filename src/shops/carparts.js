import { wordsIn } from '../../public/linkname.js'

// Links look like /details/headlight/replacement/set-repf100197: the kind of part, the maker, then the part number.
// No picture or price: they aren’t in the link, and CarParts.com answers other sites with a check for robots or an error.
export default {
  name: 'CarParts.com',
  owns: host => /(^|\.)carparts\.com$/.test(host),
  title: parts => parts[0] === 'details' && parts[3] ? [...wordsIn(parts[2]), ...wordsIn(parts[1])] : [],
}
