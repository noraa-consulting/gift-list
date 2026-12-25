const pictureHost = 'https://assets.designerbrands.com'

// Links look like /product/journee-saarii-pump/594878?activeColor=104
// No price: it isn't in the link, and we found no way for a web page to ask DSW for it.
export default {
  name: 'DSW',
  owns: host => /(^|\.)dsw\.com$/.test(host),
  // Pictures are filed under the shoe's number and its colour's number.
  picture(url) {
    const number = url.pathname.match(/\/product\/[^/]+\/(\d+)\/?$/)?.[1], colour = url.searchParams.get('activeColor')
    return number && /^\d{3}$/.test(colour) ? `${pictureHost}/match/Site_Name/${number}_${colour}_ss_01/?quality=80&w=500` : ''
  },
  pictureTip: 'On DSW, pick a color, then copy the link again.',
  pictureHost,
  anonymous: true,
}
