// Links look like /product/elegant-gold-finger-ring-512313fgeaa00.html
// No picture or price: they aren’t in the link, and Tanishq doesn’t let other sites read its pages.
export default {
  name: 'Tanishq',
  owns: host => /(^|\.)tanishq\.co\.in$/.test(host),
}
