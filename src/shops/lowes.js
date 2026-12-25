// Links look like /pd/DEWALT-20V-MAX-Brushless-3-Tool-Combo-Kit/1002278310
// No picture or price: they aren't in the link, and Lowe’s doesn’t let other sites read its pages.
export default {
  name: 'Lowe’s',
  owns: host => /(^|\.)lowes\.com$/.test(host),
}
