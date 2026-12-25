// Links look like /us/fragrance/p/125530/n5-eau-de-parfum-spray/, which the general rules read well.
// No picture or price: they aren't in the link, and Chanel answers other sites with a check for robots or an error.
export default {
  name: 'Chanel',
  owns: host => /(^|\.)chanel\.com$/.test(host),
}
