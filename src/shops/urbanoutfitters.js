// Links look like /shop/crosley-dean-record-player
// No picture or price: they aren’t in the link, and Urban Outfitters answers other sites with a check for robots or an error.
export default {
  name: 'Urban Outfitters',
  owns: host => /(^|\.)urbanoutfitters\.com$/.test(host),
}
