// Links look like /product/960489/apple-ipad-2025-11-inch-128gb-wifi-zilver.html, which the general rules read well.
// No picture or price: pictures have other numbers than the one in the link, and we found no way for a web page to ask Coolblue for them.
export default {
  name: 'Coolblue',
  owns: host => /(^|\.)coolblue\.(nl|be|de)$/.test(host),
}
