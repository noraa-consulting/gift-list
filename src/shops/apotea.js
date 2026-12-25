// Links look like /aco-d-vitamin-10-ug-citrussmak-100-st
// No picture or price: they aren't in the link, and Apotea turned our questions away, so we couldn't check.
export default {
  name: 'Apotea',
  owns: host => /(^|\.)apotea\.se$/.test(host),
}
