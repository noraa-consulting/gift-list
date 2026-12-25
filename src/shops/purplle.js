// Links look like /product/purplle-ultra-hd-matte-lipstick-dusty-lilac-06-1, which the general rules read well.
// No picture or price: they aren't in the link, and Purplle answered us with a robot check, so we couldn't check for another way.
export default {
  name: 'Purplle',
  owns: host => /(^|\.)purplle\.com$/.test(host),
}
