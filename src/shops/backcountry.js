// Links look like /patagonia-down-sweater-jacket-mens
// No picture or price: they aren't in the link, and Backcountry answers other sites with a check for robots or an error.
export default {
  name: 'Backcountry',
  owns: host => /(^|\.)backcountry\.com$/.test(host),
}
