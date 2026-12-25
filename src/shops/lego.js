// Links look like /en-us/product/shrek-donkey-puss-in-boots-72423
// No picture or price: they aren't in the link, and LEGO turned our question away, so we couldn't check for another way.
export default {
  name: 'LEGO',
  owns: host => /(^|\.)lego\.com$/.test(host),
}
