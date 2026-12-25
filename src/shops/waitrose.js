const pictureHost = 'https://ecom-su-static-prod.wtrecom.com'

// Links look like /ecom/products/waitrose-christmas-mincemeat/959801-1-2
// No price: it isn't in the link, and Waitrose cut off our questions, so we couldn't check.
export default {
  name: 'Waitrose',
  owns: host => /(^|\.)waitrose\.com$/.test(host),
  // Pictures are filed under the first of the three numbers at the end.
  picture(url) {
    const number = url.pathname.match(/\/ecom\/products\/[^/]+\/(\d+)-\d+-\d+\/?$/)?.[1]
    return number ? `${pictureHost}/images/products/11/LN_${number}_BP_11.jpg` : ''
  },
  pictureHost,
}
