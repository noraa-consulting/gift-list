// Links look like /mockneck-sweater/P264121670.html
// No picture or price: the picture's address has parts that aren't in the link, and Talbots doesn't let other sites read its pages.
export default {
  name: 'Talbots',
  owns: host => /(^|\.)talbots\.com$/.test(host),
}
