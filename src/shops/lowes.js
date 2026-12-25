// Links look like /pd/DEWALT-20V-MAX-Brushless-3-Tool-Combo-Kit/1002278310
// No picture or price: they aren't in the link, and Lowe's turned our question away, so we couldn't check for another way.
export default {
  name: 'Lowe’s',
  owns: host => /(^|\.)lowes\.com$/.test(host),
}
