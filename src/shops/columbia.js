// Links look like /p/womens-amaze-puff-vest-2164721.html
// No picture or price: they aren't in the link, and Columbia doesn't let other sites read its pages.
export default {
  name: 'Columbia',
  owns: host => /(^|\.)columbia\.com$/.test(host),
}
