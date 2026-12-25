// Links look like /shop/forever-free-maxi-dress/, which the general rules read well.
// No picture or price: they aren't in the link, and Free People answers other sites with a check for robots or an error.
export default {
  name: 'Free People',
  owns: host => /(^|\.)freepeople\.com$/.test(host),
}
