// Links look like /it/product/_amazon-amazon-fire-tv-stick-hd-2026-release-588535.html
// No picture or price: they aren't in the link, and MediaWorld turned our questions away, so we couldn't check for another way.
export default {
  name: 'MediaWorld',
  owns: host => /(^|\.)mediaworld\.it$/.test(host),
}
