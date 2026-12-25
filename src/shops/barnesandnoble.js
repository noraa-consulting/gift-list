// Links look like /w/yami-hara-mizuki-tsujimura/1142802944?ean=9781975367763, with the author after the title.
// No picture: they may be filed under the ean number, but we couldn’t check that.
// No price: it isn't in the link, and we found no way for a web page to ask Barnes & Noble for it. See “Shops” in DESIGN.md.
export default {
  name: 'Barnes & Noble',
  owns: host => /(^|\.)barnesandnoble\.com$/.test(host),
}
