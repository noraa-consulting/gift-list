// Links look like /s/lotus-sneaker-women/8789725
// No picture or price: they aren’t in the link, and Nordstrom doesn’t let other sites read its pages.
export default {
  name: 'Nordstrom',
  owns: host => /(^|\.)nordstrom\.com$/.test(host),
}
