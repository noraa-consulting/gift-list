// Links look like /new-york-yankees/mens-…-player-jersey/t-47115432+p-138824853986076+z-9-3571796580
// No picture or price: they aren’t in the link, and MLB Shop answers other sites with a check for robots or an error.
export default {
  name: 'MLB Shop',
  owns: host => /(^|\.)mlbshop\.com$/.test(host),
}
