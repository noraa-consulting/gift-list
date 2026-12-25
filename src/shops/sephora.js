// Links look like /product/summer-fridays-lip-butter-balm-P455936, or /p/better-rouge---rouge-a-levres-satin-P10046081.html in France
// No picture or price: they aren't in the link, and Sephora doesn’t let other sites read its pages.
export default {
  name: 'Sephora',
  owns: host => /(^|\.)(sephora\.com|sephora\.fr|sephora\.com\.br)$/.test(host),
}
