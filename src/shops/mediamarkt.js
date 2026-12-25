// Links look like /de/product/_xiaomi-17t-pro-512-gb-black-dual-sim-3047637.html
// No picture or price: they aren't in the link, and MediaMarkt doesn’t let other sites read its pages.
export default {
  name: 'MediaMarkt',
  owns: host => /(^|\.)mediamarkt\.(de|nl|es|com\.tr)$/.test(host),
}
