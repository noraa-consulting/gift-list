// Links look like /listing/526025742/personalized-leather-wallet-personalized, which the general rules read well.
// No picture or price: Etsy only answers apps that have a key.
export default {
  name: 'Etsy',
  owns: host => /(^|\.)etsy\.com$/.test(host),
}
