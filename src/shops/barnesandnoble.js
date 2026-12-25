// Links look like /w/yami-hara-mizuki-tsujimura/1142802944?ean=9781975367763, with the author after the title.
// No pictures: they may be filed under the ean number, but we couldn’t check that.
export default {
  name: 'Barnes & Noble',
  owns: host => /(^|\.)barnesandnoble\.com$/.test(host),
}
