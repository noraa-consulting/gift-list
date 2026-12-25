// Links look like /p/jag-leonie-top
// No picture or price: they aren't in the link, and Myer doesn't let other sites read its pages.
export default {
  name: 'Myer',
  owns: host => /(^|\.)myer\.com\.au$/.test(host),
}
