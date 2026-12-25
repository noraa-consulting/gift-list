// Most links carry only the listing's number, such as /itm/128001171570. Older ones have the name before it, which the general rules read.
// No picture or price: they aren't in the link, and we found no way for a web page to ask eBay for them. See “Shops” in DESIGN.md.
export default {
  name: 'eBay',
  owns: host => /(^|\.)ebay\.(com|ca|co\.uk|de|fr|it|es|at|ch|be|nl|ie|pl|ph|com\.(au|hk|my|sg))$/.test(host),
}
