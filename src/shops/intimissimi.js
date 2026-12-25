import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://www.intimissimi.com'

// Links look like /us/product/eyes_of_desire_demilune_chemise-LCD2627.html?dwvar_LCD2627_Z_COL_INT=019
// No price: it isn't in the link, and we found no way for a web page to ask Intimissimi for it.
export default {
  name: 'Intimissimi',
  owns: host => /(^|\.)intimissimi\.com$/.test(host),
  title(parts) {
    return parts.includes('product') ? wordsIn(parts.at(-1).replace(/-[A-Z0-9]+\.html$/, '')) : []
  },
  // Pictures are filed under the product code followed by the colour code, so the link has to say the colour.
  picture(url) {
    const code = url.pathname.match(/\/product\/[^/]+-([A-Z0-9]+)\.html$/)?.[1], colour = code && url.searchParams.get(`dwvar_${code}_Z_COL_INT`)
    return /^[A-Z0-9]+$/.test(colour ?? '') ? `${pictureHost}/dw/image/v2/BHHR_PRD/on/demandware.static/-/Sites-INT_EC_COM/default/images/${code}${colour}-F.jpeg?sw=600` : ''
  },
  pictureTip: 'Choose a colour on Intimissimi’s page, then copy the link again.',
  pictureHost,
}
