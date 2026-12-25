import { wordsIn } from '../../public/linkname.js'

// Links look like /clothing-bags/sweatshirts/champion-r-crewneck-sweatshirt-heat-transfer
// No picture or price: the link has only words, and we found no way for a web page to ask Vistaprint for them.
export default {
  name: 'Vistaprint',
  owns: host => /(^|\.)vistaprint\.com$/.test(host),
  title: parts => wordsIn(parts.at(-1) ?? '').filter(w => w !== 'r'), // the “r” is what’s left of ®
}
