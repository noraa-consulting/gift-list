// Links look like /shop/product/splendid-harper-sweater?ID=5008555
// No picture or price: they aren't in the link, and Bloomingdale’s answers other sites with a check for robots or an error.
export default {
  name: 'Bloomingdale’s',
  owns: host => /(^|\.)bloomingdales\.com$/.test(host),
}
