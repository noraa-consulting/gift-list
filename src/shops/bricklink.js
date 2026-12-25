const pictureHost = 'https://img.bricklink.com'

// Links look like /v2/catalog/catalogitem.page?S=10190-1 for a set, or ?M=sw0180 for a minifigure
// No name: the link has only numbers or codes, so there are no words to read.
export default {
  name: 'BrickLink',
  owns: host => /(^|\.)bricklink\.com$/.test(host),
  title: () => [], // only numbers, never a name
  // Pictures are filed under the number. This isn't a documented feature, so it could stop working.
  picture(url) {
    if (!/\/catalogitem\.(page|asp)$/i.test(url.pathname)) return ''
    const set = url.searchParams.get('S')?.match(/^\w+-\d+$/)?.[0], figure = url.searchParams.get('M')?.match(/^\w+$/)?.[0]
    return set ? `${pictureHost}/ItemImage/SN/0/${set}.png` : figure ? `${pictureHost}/ItemImage/MN/0/${figure}.png` : ''
  },
  pictureTip: 'We can only show BrickLink pictures for whole sets and minifigures, so this one gets a drawing.',
  pictureHost,
  anonymous: true,
  // No price: BrickLink doesn't let other sites read its pages.
}
