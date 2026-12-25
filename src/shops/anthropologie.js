// Links look like /shop/blockprinted-monogram-mug
// No picture or price: they aren't in the link, and Anthropologie turned our questions away, so we couldn't check for another way.
export default {
  name: 'Anthropologie',
  owns: host => /(^|\.)anthropologie\.com$/.test(host),
}
