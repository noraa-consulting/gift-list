import { wordsIn } from '../../public/linkname.js'

// Links look like /us/en/pr/women/handbags/…/gg-marmont-small-shoulder-bag-p-837280AAE381000
// No picture or price: they aren't in the link, and Gucci turned our questions away, so we couldn't check.
export default {
  name: 'Gucci',
  owns: host => /(^|\.)gucci\.com$/.test(host),
  title: parts => parts.includes('pr') ? wordsIn(parts.at(-1).replace(/-p-\w+$/, '')) : [],
}
