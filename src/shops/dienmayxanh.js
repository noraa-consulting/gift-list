// Links look like /may-giat/toshiba-aw-e920lv
// No picture or price: they aren't in the link, and Điện máy XANH doesn’t answer other sites.
export default {
  name: 'Điện máy XANH',
  owns: host => /(^|\.)dienmayxanh\.com$/.test(host),
}
