// Links look like /item/3256811636280668.html.
// No name: the link has only a number, so there are no words to read.
// No picture or price: they aren't in the link, and we found no way for a web page to ask AliExpress for them. See “Shops” in DESIGN.md.
export default {
  name: 'AliExpress',
  owns: host => /(^|\.)aliexpress\.(com|us|ru)$/.test(host),
}
