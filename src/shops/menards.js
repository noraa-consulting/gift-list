import { wordsIn } from '../../public/linkname.js'

// Links look like /main/paint/…/dura-clean-blue-color-family/duraclnintqt-138-3db-sg/p-60894774730-c-8025.htm: the name, the model, then numbers.
// No picture or price: they aren't in the link, and Menards answered us with a robot check, so we couldn't check for another way.
export default {
  name: 'Menards',
  owns: host => /(^|\.)menards\.com$/.test(host),
  title: parts => wordsIn(parts.at(-3) ?? ''),
}
