// Links look like /shop/product/kitchenaid-artisan-series-5-qt.-tilt-head-stand-mixer?ID=6725407
// No picture or price: they aren't in the link, and Macy’s answers other sites with a check for robots or an error.
export default {
  name: 'Macy’s',
  owns: host => /(^|\.)macys\.com$/.test(host),
}
