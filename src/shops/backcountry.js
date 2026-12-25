// Links look like /patagonia-down-sweater-jacket-mens
// No picture or price: they aren't in the link, and Backcountry turned our questions away, so we couldn't check.
export default {
  name: 'Backcountry',
  owns: host => /(^|\.)backcountry\.com$/.test(host),
}
