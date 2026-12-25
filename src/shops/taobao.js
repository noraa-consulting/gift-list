// Links carry only the product's number, such as /item.htm?id=692815138312, so there's no name to read.
// No picture or price: they aren't in the link, and we found no way for a web page to ask Taobao for them. See “Shops” in DESIGN.md.
export default {
  name: 'Taobao',
  owns: host => /(^|\.)taobao\.com$/.test(host),
}
