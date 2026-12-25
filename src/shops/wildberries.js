// Links carry only the product's number, such as /catalog/171493580/detail.aspx.
// No name: the link has only a number, so there are no words to read.
// No picture: they're spread over many numbered addresses. Which one holds a product isn't in the link, and new ones keep being added.
// No price: it isn't in the link, and we found no way for a web page to ask Wildberries for it. See “Shops” in DESIGN.md.
export default {
  name: 'Wildberries',
  owns: host => /(^|\.)(wildberries\.(ru|by|kz|am|kg|uz|ge)|wb\.ru)$/.test(host),
}
