// Links look like /us/en/product/the-super-puff%E2%84%A2/126464.html
// No picture or price: they aren’t in the link, and Aritzia doesn’t let other sites read its pages.
export default {
  name: 'Aritzia',
  owns: host => /(^|\.)aritzia\.com$/.test(host),
}
