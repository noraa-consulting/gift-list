// Links look like /product/5-10-20pcs-led-christmas-slap-bracelets-santa/1124061777.html
// No picture or price: they aren’t in the link, and DHgate doesn’t let other sites read its pages.
export default {
  name: 'DHgate',
  owns: host => /(^|\.)dhgate\.com$/.test(host),
}
