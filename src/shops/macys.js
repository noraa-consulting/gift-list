// Links look like /shop/product/kitchenaid-artisan-series-5-qt.-tilt-head-stand-mixer?ID=6725407
// No picture or price: they aren't in the link, and Macy’s turned our questions away, so we couldn't check.
export default {
  name: 'Macy’s',
  owns: host => /(^|\.)macys\.com$/.test(host),
}
