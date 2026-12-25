// Links look like /p/duralast-gold-disc-brake-pad-set-dg855/887767, which the general rules read well.
// No picture or price: they aren't in the link, and AutoZone answers other sites with a check for robots or an error.
export default {
  name: 'AutoZone',
  owns: host => /(^|\.)autozone\.com$/.test(host),
}
