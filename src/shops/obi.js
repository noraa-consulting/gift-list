// Links look like /p/8200735/kuenstlicher-weihnachtsbaum-nagano-tannenbaum-180-cm-kunsttanne-gruen, which the general rules read well.
// No picture or price: pictures are filed under a random code, and OBI doesn't let other sites read its pages.
export default {
  name: 'OBI',
  owns: host => /(^|\.)obi\.de$/.test(host),
}
