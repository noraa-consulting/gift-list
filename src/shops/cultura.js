import { wordsIn } from '../../public/linkname.js'

// Links look like /p-mon-imagier-de-rennes-9782493746139.html
// No picture or price: they aren’t in the link, and Cultura doesn’t let other sites read its pages.
export default {
  name: 'Cultura',
  owns: host => /(^|\.)cultura\.com$/.test(host),
  title: parts => /^p-.+\.html$/.test(parts.at(-1) ?? '') ? wordsIn(parts.at(-1).slice(2)) : [],
}
