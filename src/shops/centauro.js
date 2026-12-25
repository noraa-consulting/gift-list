// Links look like /tenis-masculino-nike-revolution-8-995996.html
// No picture or price: Centauro turned our questions away, so we couldn’t check.
export default {
  name: 'Centauro',
  owns: host => /(^|\.)centauro\.com\.br$/.test(host),
}
