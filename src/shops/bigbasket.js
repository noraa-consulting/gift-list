// Links look like /pd/241600/tata-salt-iodized-1-kg-pouch/
// No picture or price: they aren't in the link, and bigbasket turned our questions away, so we couldn't check.
export default {
  name: 'bigbasket',
  owns: host => /(^|\.)bigbasket\.com$/.test(host),
}
