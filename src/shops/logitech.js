// Links look like /en-us/shop/p/mobi-fold-mouse
// No picture or price: they aren't in the link, and we found no way for a web page to ask Logitech for them.
export default {
  name: 'Logitech',
  owns: host => /(^|\.)(logitech\.com|logitechg\.com)$/.test(host),
}
