// Links look like /eng-us/products/neverfull-mm-monogram-nvprod5350101v/M46975
// No picture or price: they aren't in the link, and Louis Vuitton turned our questions away, so we couldn't check.
export default {
  name: 'Louis Vuitton',
  owns: host => /^((www|[a-z]{2})\.)?louisvuitton\.com$/.test(host),
}
