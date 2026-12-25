// Links look like /product/caron-cakes-yarn-M10481921
// No picture or price: Michaels turned our questions away, so we couldn’t check.
export default {
  name: 'Michaels',
  owns: host => /(^|\.)michaels\.com$/.test(host),
}
