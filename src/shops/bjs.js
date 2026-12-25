// Links look like /product/berkley-jensen-household-disinfecting-wipes-340-ct/3000000000002556759
// No picture or price: BJ’s turned our questions away, so we couldn’t check.
export default {
  name: 'BJ’s',
  owns: host => /(^|\.)bjs\.com$/.test(host),
}
