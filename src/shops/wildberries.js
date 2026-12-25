// Links carry only the product's number, such as /catalog/171493580/detail.aspx, so there's no name to read.
// No pictures: they're spread over many numbered addresses. Which one holds a product isn't in the link, and new ones keep being added.
export default {
  name: 'Wildberries',
  owns: host => /(^|\.)(wildberries\.(ru|by|kz|am|kg|uz|ge)|wb\.ru)$/.test(host),
}
