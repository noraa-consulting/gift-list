// Links look like /product/243702/rei-co-op-half-dome-2-tent-with-footprint, which the general rules read well.
// No picture or price: they aren't in the link, and REI dropped our connection, so we couldn't check for another way.
export default {
  name: 'REI',
  owns: host => /(^|\.)rei\.com$/.test(host),
}
