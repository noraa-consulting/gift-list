// Links look like /gb/brown-high-heeled-boots-l19850671
// No picture or price: they aren't in the link, and Stradivarius met us with a robot check, so we couldn't look further.
export default {
  name: 'Stradivarius',
  owns: host => /(^|\.)stradivarius\.com$/.test(host),
}
