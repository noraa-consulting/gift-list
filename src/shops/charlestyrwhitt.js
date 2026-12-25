// Links look like /us/silk-grenadine-tie---dark-green/TIL0640DGN.html
// No picture or price: the picture is filed by kind of product, which the link doesn’t say, and Charles Tyrwhitt doesn’t let other sites read its pages.
export default {
  name: 'Charles Tyrwhitt',
  owns: host => /(^|\.)charlestyrwhitt\.com$/.test(host),
}
