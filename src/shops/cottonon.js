const pictureHost = 'https://cottonon.com'

// Links look like /US/ultra-soft-contrast-t-bar-tank/6340197-11.html, the product's number then the colour's
// No price: it isn't in the link, and we found no way for a web page to ask Cotton On for it.
export default {
  name: 'Cotton On',
  owns: host => /(^|\.)cottonon\.com$/.test(host),
  picture(url) {
    const [, code, number] = url.pathname.match(/\/((\d{7})-\d{2})\.html$/) ?? []
    return code ? `${pictureHost}/dw/image/v2/BBDS_PRD/on/demandware.static/-/Sites-catalog-master-body/default/${number}/${code}-2.jpg?sw=640&sh=960&sm=fit` : ''
  },
  pictureHost,
}
