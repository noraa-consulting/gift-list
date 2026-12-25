import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://assets.lanebryant.com'

// Links look like /satin-blouson-sleeve-tiered-midi-dress/prd-405344.html?dwvar_405344_color=0000111442
// No price: it isn't in the link, and Lane Bryant's pages sent us to a robot check, so we couldn't look for another way.
export default {
  name: 'Lane Bryant',
  owns: host => /(^|\.)lanebryant\.com$/.test(host),
  title: parts => /^prd-\d+/.test(parts.at(-1) ?? '') && parts.length > 1 && parts.at(-2) !== 'product' ? wordsIn(parts.at(-2).replace(/[®™:]/g, '')) : [],
  // Pictures are filed under the product's number and the colour's.
  picture(url) {
    const number = url.pathname.match(/\/prd-(\d+)\.html$/)?.[1], colour = url.searchParams.get(`dwvar_${number}_color`)
    return number && /^\d{10}$/.test(colour) ? `${pictureHost}/image/upload/t_pdpMainImage/LB/${number}_${colour}` : ''
  },
  pictureTip: 'Choose a colour on Lane Bryant’s page, then copy the link again.',
  pictureHost,
  anonymous: true,
}
