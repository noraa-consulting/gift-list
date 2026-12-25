// Links look like /shop/y3/goods/75509596/
// No picture or price: they aren't in the link, and we found no way for a web page to ask ZOZOTOWN for them. See “Shops” in DESIGN.md.
// No name: the link has only numbers or codes, so there are no words to read.
export default {
  name: 'ZOZOTOWN',
  owns: host => /(^|\.)zozo\.jp$/.test(host),
  title: () => [], // only numbers, never a name
}
