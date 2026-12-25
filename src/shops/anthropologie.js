// Links look like /shop/blockprinted-monogram-mug
// No picture or price: they aren't in the link, and Anthropologie answers other sites with a check for robots or an error.
export default {
  name: 'Anthropologie',
  owns: host => /(^|\.)anthropologie\.com$/.test(host),
}
