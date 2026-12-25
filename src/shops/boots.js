// Links look like /giorgio-armani-si-eau-de-parfum-100ml-10162579
// No picture or price: they aren't in the link, and Boots turned our questions away, so we couldn't check.
export default {
  name: 'Boots',
  owns: host => /(^|\.)boots\.com$/.test(host),
}
