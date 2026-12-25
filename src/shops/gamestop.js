// Links look like /video-games/playstation-5/products/neva---playstation-5/424140.html
// No picture or price: the picture's number isn't the one in the link, and GameStop doesn't let other sites read its pages.
export default {
  name: 'GameStop',
  owns: host => /(^|\.)gamestop\.com$/.test(host),
}
