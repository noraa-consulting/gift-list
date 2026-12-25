// Links look like /item/84547213, with no name in them. Older ones had it: /auctions/Vintage-Canon-8mm-zoom-movie-camera-29860338.html
export default {
  name: 'ShopGoodwill',
  owns: host => /(^|\.)shopgoodwill\.com$/.test(host),
  // No pictures or prices: the link has neither, and ShopGoodwill doesn't let other sites read its pages.
}
