// Links look like /p/duralast-gold-disc-brake-pad-set-dg855/887767, which the general rules read well.
// No picture or price: they aren't in the link, and AutoZone turned our questions away, so we couldn't check for another way.
export default {
  name: 'AutoZone',
  owns: host => /(^|\.)autozone\.com$/.test(host),
}
