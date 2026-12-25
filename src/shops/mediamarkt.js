// Links look like /de/product/_xiaomi-17t-pro-512-gb-black-dual-sim-3047637.html
// No picture or price: they aren't in the link, and MediaMarkt turned our questions away, so we couldn't check for another way.
export default {
  name: 'MediaMarkt',
  owns: host => /(^|\.)mediamarkt\.(de|nl|es|com\.tr)$/.test(host),
}
