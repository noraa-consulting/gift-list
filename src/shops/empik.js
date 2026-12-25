import { wordsIn } from '../../public/linkname.js'

// Links look like /atomic-habits-clear-james,p1148352716,ksiazka-p: the name, the number, then the kind of thing
// No picture or price: they aren’t in the link, and Empik turned our questions away, so we couldn’t check for another way.
export default {
  name: 'Empik',
  owns: host => /(^|\.)empik\.com$/.test(host),
  title: parts => /,p\d+,/.test(parts.at(-1) ?? '') ? wordsIn(parts.at(-1).split(',')[0]) : [],
}
