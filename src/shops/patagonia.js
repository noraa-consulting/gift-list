// Links look like /product/womens-down-sweater-hoody/84712.html, or eu.patagonia.com/gb/en/product/…
// No picture or price: they aren’t in the link, and Patagonia doesn’t let other sites read its pages.
export default {
  name: 'Patagonia',
  owns: host => /(^|\.)patagonia\.com$/.test(host),
}
