// Links look like /us/store/products/super-mario-bros-wonder-switch/, which the general rules read well.
// No picture or price: pictures are filed under codes that aren't in the link, and Nintendo doesn't let other sites read its pages.
export default {
  name: 'Nintendo',
  owns: host => /(^|\.)nintendo\.com$/.test(host),
}
