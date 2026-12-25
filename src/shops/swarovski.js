// Links look like /en-US/p-M5720857/Ariana-Grande-x-Swarovski-necklace-Mixed-cuts-Heart-White-Rhodium-plated
// No picture or price: they aren't in the link, and Swarovski doesn’t let other sites read its pages.
export default {
  name: 'Swarovski',
  owns: host => /(^|\.)swarovski\.com$/.test(host),
}
