const pictureHost = 'https://images.dunelm.com'

// Links look like /product/beatrice-wide-2-drawer-bedside-table-1000256500?defaultSkuId=30996481
// No price: it isn't in the link, and Dunelm doesn't let other sites read its pages.
export default {
  name: 'Dunelm',
  owns: host => /(^|\.)dunelm\.com$/.test(host),
  // Pictures are filed under the number of the colour or size, which is in the link as defaultSkuId.
  picture(url) {
    const number = url.searchParams.get('defaultSkuId')
    return url.pathname.startsWith('/product/') && /^\d+$/.test(number ?? '') ? `${pictureHost}/${number}.jpg` : ''
  },
  pictureTip: 'This Dunelm link doesn’t say which colour or size you mean, so we’ll show a drawing. Choose one on Dunelm’s page and copy the link again.',
  pictureHost,
  anonymous: true,
}
