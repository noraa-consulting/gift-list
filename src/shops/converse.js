// Links look like /shop/p/at-your-service-canvas-high-top-unisex-high-top-shoe/A18479C.html
// No picture or price: they aren’t in the link, and Converse doesn’t let other sites read its pages.
export default {
  name: 'Converse',
  owns: host => /(^|\.)converse\.com$/.test(host),
}
