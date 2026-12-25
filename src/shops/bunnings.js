// Links look like /aeg-18v-brushless-hammer-drill-kit_p0524607
// No picture or price: they aren't in the link, and Bunnings doesn’t let other sites read its pages.
export default {
  name: 'Bunnings',
  owns: host => /(^|\.)bunnings\.com\.au$/.test(host),
}
