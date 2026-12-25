// Links look like /new-york-yankees/mens-…-player-jersey/t-47115432+p-138824853986076+z-9-3571796580
// No picture or price: MLB Shop turned our questions away, so we couldn’t check whether the link leads to either.
export default {
  name: 'MLB Shop',
  owns: host => /(^|\.)mlbshop\.com$/.test(host),
}
