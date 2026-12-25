// Links look like /women-slippers/tasman-nubuck/1184353.html
// No picture or price: they aren't in the link, and UGG turned our questions away, so we couldn't check for another way.
export default {
  name: 'UGG',
  owns: host => /(^|\.)ugg\.com$/.test(host),
}
