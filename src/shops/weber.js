// Links look like /US/en/gas/spirit/spirit-e-325-lp-blk/1500789.html or /en-us/products/spirit-e-435-gas-grill-natural-gas-black-1500783
// No picture or price: they aren't in the link, and Weber turned our questions away, so we couldn't check for another way.
export default {
  name: 'Weber',
  owns: host => /(^|\.)weber\.com$/.test(host),
}
