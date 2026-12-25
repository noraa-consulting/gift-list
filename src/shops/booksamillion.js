// Links look like /p/Fourth-Wing/Rebecca-Yarros/9781649374042
// No picture or price: they aren’t in the link, and Books-A-Million doesn’t let other sites read its pages.
export default {
  name: 'Books-A-Million',
  owns: host => /(^|\.)booksamillion\.com$/.test(host),
}
