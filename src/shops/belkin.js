// Links look like /p/cat-6-premium-snagless-patch-cable-3-feet-blue/A3L9002-03-BLUS.html
// No picture or price: they aren’t in the link, and Belkin doesn’t let other sites read its pages.
export default {
  name: 'Belkin',
  owns: host => /(^|\.)belkin\.com$/.test(host),
}
