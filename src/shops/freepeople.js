// Links look like /shop/forever-free-maxi-dress/, which the general rules read well.
// No picture or price: they aren't in the link, and Free People turned our questions away, so we couldn't check for another way.
export default {
  name: 'Free People',
  owns: host => /(^|\.)freepeople\.com$/.test(host),
}
