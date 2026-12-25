// Links look like /produto/42466/memoria-ddr4-spectrum-blitz-8gb-3200mhz-preto-st-rm-bz8g32c16bd4
// No picture or price: pictures have a number that isn't in the link, and TerabyteShop turned our questions away, so we couldn't check for another way.
export default {
  name: 'TerabyteShop',
  owns: host => /(^|\.)terabyteshop\.com\.br$/.test(host),
}
