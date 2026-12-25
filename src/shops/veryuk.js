// Links look like /sage-smart-kettle/1600548986.prd
// No picture or price: they aren't in the link, and Very turned our questions away, so we couldn't check for another way.
export default {
  name: 'Very',
  owns: host => /(^|\.)very\.co\.uk$/.test(host),
}
