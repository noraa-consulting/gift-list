// Links carry only the product's number, such as /100012043978.html, so there's no name to read.
// No picture or price: they aren't in the link, and we found no way for a web page to ask JD.com for them. See “Shops” in DESIGN.md.
export default {
  name: 'JD.com',
  owns: host => /(^|\.)jd\.(com|hk)$/.test(host),
}
