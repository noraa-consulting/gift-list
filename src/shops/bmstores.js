// Links look like /products/goodmans-anti-tangle-cordless-vacuum-cleaner-439457
// No picture or price: the picture's file name can't be worked out from the link, and B&M turned our questions away, so we couldn't check.
export default {
  name: 'B&M',
  owns: host => /(^|\.)bmstores\.co\.uk$/.test(host),
}
