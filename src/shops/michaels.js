// Links look like /product/caron-cakes-yarn-M10481921
// No picture or price: they aren’t in the link, and Michaels answers other sites with a check for robots or an error.
export default {
  name: 'Michaels',
  owns: host => /(^|\.)michaels\.com$/.test(host),
}
