// Links look like /product/purplle-ultra-hd-matte-lipstick-dusty-lilac-06-1, which the general rules read well.
// No picture or price: they aren't in the link, and Purplle doesn’t let other sites read its pages.
export default {
  name: 'Purplle',
  owns: host => /(^|\.)purplle\.com$/.test(host),
}
