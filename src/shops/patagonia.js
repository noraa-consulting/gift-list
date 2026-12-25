// Links look like /product/womens-down-sweater-hoody/84712.html, or eu.patagonia.com/gb/en/product/…
// No picture or price: Patagonia only showed us a maintenance page, so we couldn’t check.
export default {
  name: 'Patagonia',
  owns: host => /(^|\.)patagonia\.com$/.test(host),
}
