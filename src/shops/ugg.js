// Links look like /women-slippers/tasman-nubuck/1184353.html
// No picture or price: they aren't in the link, and UGG answers other sites with a check for robots or an error.
export default {
  name: 'UGG',
  owns: host => /(^|\.)ugg\.com$/.test(host),
}
