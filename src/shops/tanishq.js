// Links look like /product/elegant-gold-finger-ring-512313fgeaa00.html
// No picture or price: Tanishq turned our questions away, so we couldn’t check.
export default {
  name: 'Tanishq',
  owns: host => /(^|\.)tanishq\.co\.in$/.test(host),
}
