// Links carry only the product's number, such as /100012043978.html.
// No name: the link has only a number, so there are no words to read.
// No picture or price: they aren't in the link, and we found no way for a web page to ask JD.com for them. See “Shops” in DESIGN.md.
export default {
  name: 'JD.com',
  owns: host => /(^|\.)jd\.(com|hk)$/.test(host),
}
