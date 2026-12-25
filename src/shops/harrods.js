// Links look like /en-gb/p/harrods-1834-scented-candle-700g-000000000007890743
// No picture or price: they aren't in the link, and Harrods answers other sites with a check for robots or an error.
export default {
  name: 'Harrods',
  owns: host => /(^|\.)harrods\.com$/.test(host),
}
