// Links look like /sage-smart-kettle/1600548986.prd
// No picture or price: they aren't in the link, and Very answers other sites with a check for robots or an error.
export default {
  name: 'Very',
  owns: host => /(^|\.)very\.co\.uk$/.test(host),
}
