// Links look like /s/chloe-58mm-gradient-oval-sunglasses/8771181
// No picture or price: they aren't in the link, and Nordstrom Rack doesn't let other sites read its pages.
export default {
  name: 'Nordstrom Rack',
  owns: host => /(^|\.)nordstromrack\.com$/.test(host),
}
