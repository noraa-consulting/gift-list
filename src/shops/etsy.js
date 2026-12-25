// Links look like /listing/526025742/personalized-leather-wallet-personalized, which the general rules read well.
// No picture or price: they aren’t in the link, and Etsy doesn’t let other sites read its pages.
export default {
  name: 'Etsy',
  owns: host => /(^|\.)etsy\.com$/.test(host),
}
