// Links look like /nl-nl/p/3227780/perla-servetten-wit/
// No picture or price: they aren't in the link, and Action doesn't let other sites read its pages.
export default {
  name: 'Action',
  owns: host => /(^|\.)action\.com$/.test(host),
}
