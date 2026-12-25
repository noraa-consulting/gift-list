import { wordsIn } from '../../public/linkname.js'

// Links look like /p/photo-books/photo-book-styles/photo-wrapped-photo-book
// No picture or price: they aren't in the link, and we found no way for a web page to ask Shutterfly for them.
export default {
  name: 'Shutterfly',
  owns: host => /(^|\.)shutterfly\.com$/.test(host),
  title: parts => parts[0] === 'p' && parts.length > 1 ? wordsIn(parts.at(-1)) : [], // the kinds it's filed under come first
}
