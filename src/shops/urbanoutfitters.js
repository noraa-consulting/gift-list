// Links look like /shop/crosley-dean-record-player
// No picture or price: Urban Outfitters turned our questions away, so we couldn’t check.
export default {
  name: 'Urban Outfitters',
  owns: host => /(^|\.)urbanoutfitters\.com$/.test(host),
}
