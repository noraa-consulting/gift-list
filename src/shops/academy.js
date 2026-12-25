// Links look like /p/ruger-bx-1-22-lr-10-22-magazines-3-pack
// No picture or price: they aren't in the link, and Academy doesn't let other sites read its pages.
export default {
  name: 'Academy',
  owns: host => /(^|\.)academy\.com$/.test(host),
}
