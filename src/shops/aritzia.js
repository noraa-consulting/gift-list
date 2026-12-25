// Links look like /us/en/product/the-super-puff%E2%84%A2/126464.html
// No picture or price: Aritzia turned our questions away, so we couldn’t check.
export default {
  name: 'Aritzia',
  owns: host => /(^|\.)aritzia\.com$/.test(host),
}
