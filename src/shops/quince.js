// Links look like /women/cashmere/cashmere-crewneck-sweater
// No picture or price: they aren’t in the link, and Quince doesn’t let other sites read its pages.
export default {
  name: 'Quince',
  owns: host => /(^|\.)quince\.com$/.test(host),
}
