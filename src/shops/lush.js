// Links look like /uk/en/p/slow-down-bath-bomb
// No picture or price: they aren't in the link, and Lush turned our questions away, so we couldn't check.
export default {
  name: 'Lush',
  owns: host => /(^|\.)lush\.com$/.test(host),
}
