// Links look like /us/fragrance/p/125530/n5-eau-de-parfum-spray/, which the general rules read well.
// No picture or price: they aren't in the link, and Chanel turned our questions away, so we couldn't check for another way.
export default {
  name: 'Chanel',
  owns: host => /(^|\.)chanel\.com$/.test(host),
}
