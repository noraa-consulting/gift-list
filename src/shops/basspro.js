// Links look like /p/bass-pro-shops-tinylite-spinning-rod-and-reel-combo-100057732, or /shop/en/ and then the name
// No picture or price: they aren't in the link, and Bass Pro Shops turned our questions away, so we couldn't check for them.
export default {
  name: 'Bass Pro Shops',
  owns: host => /(^|\.)basspro\.com$/.test(host),
}
