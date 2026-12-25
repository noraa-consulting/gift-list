// Links carry only the product's number, such as /item.htm?id=996951010784, so there's no name to read.
// No picture or price: they aren't in the link, and we found no way for a web page to ask Tmall for them. See “Shops” in DESIGN.md.
export default {
  name: 'Tmall',
  owns: host => /(^|\.)tmall\.(com|hk)$/.test(host),
}
