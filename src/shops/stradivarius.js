// Links look like /gb/brown-high-heeled-boots-l19850671
// No picture or price: they aren’t in the link, and Stradivarius doesn’t let other sites read its pages.
export default {
  name: 'Stradivarius',
  owns: host => /(^|\.)stradivarius\.com$/.test(host),
}
