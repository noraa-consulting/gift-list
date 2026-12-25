// Links look like /us/en/product/equateur-twilly-H061798Sv03/, which the general rules read well.
// No picture or price: they aren't in the link, and Hermès answers other sites with a check for robots or an error.
export default {
  name: 'Hermès',
  owns: host => /(^|\.)hermes\.com$/.test(host),
}
