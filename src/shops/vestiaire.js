import { wordsIn } from '../../public/linkname.js'

// Links look like /women-bags/handbags/chanel/black-leather-timeless-chanel-handbag-4232985.shtml
export default {
  name: 'Vestiaire Collective',
  owns: host => /(^|\.)vestiairecollective\.com$/.test(host),
  title: parts => /-\d+\.shtml$/.test(parts.at(-1) ?? '') ? wordsIn(parts.at(-1).replace(/-\d+\.shtml$/, '')) : [],
  // No pictures or prices: the link has neither, and Vestiaire Collective doesn't let other sites read its pages.
}
