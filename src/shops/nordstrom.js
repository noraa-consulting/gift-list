// Links look like /s/lotus-sneaker-women/8789725
// No picture or price: they aren’t in the link, and Nordstrom’s pages check for robots before showing anything, so we couldn’t ask.
export default {
  name: 'Nordstrom',
  owns: host => /(^|\.)nordstrom\.com$/.test(host),
}
