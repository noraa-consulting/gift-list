// Links look like /tenis-masculino-nike-revolution-8-995996.html
// No picture or price: they aren’t in the link, and Centauro doesn’t let other sites read its pages.
export default {
  name: 'Centauro',
  owns: host => /(^|\.)centauro\.com\.br$/.test(host),
}
