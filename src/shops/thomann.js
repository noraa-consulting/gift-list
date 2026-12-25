import { wordsIn } from '../../public/linkname.js'

// Links look like /de/yamaha_p_145_b.htm
// No picture or price: they aren't in the link, and we found no way for a web page to ask Thomann for them.
export default {
  name: 'Thomann',
  owns: host => /(^|\.)thomann\.de$/.test(host),
  // Product pages end in .htm. Lists of products end in .html.
  title: parts => /\.htm$/.test(parts.at(-1)) ? wordsIn(parts.at(-1), { codes: true }) : [],
}
