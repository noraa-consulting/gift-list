// Links look like /product/berkley-jensen-household-disinfecting-wipes-340-ct/3000000000002556759
// No picture or price: they aren’t in the link, and BJ’s answers other sites with a check for robots or an error.
export default {
  name: 'BJ’s',
  owns: host => /(^|\.)bjs\.com$/.test(host),
}
