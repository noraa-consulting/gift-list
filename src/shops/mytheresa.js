// Links look like /us/en/women/saint-laurent-shopping-large-leather-tote-black-p00589783
// No picture or price: they aren't in the link, and the pages Mytheresa sent us had no product in them and can't be read by other sites.
export default {
  name: 'Mytheresa',
  owns: host => /(^|\.)mytheresa\.com$/.test(host),
}
