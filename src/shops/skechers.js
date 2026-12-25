const pictureHost = 'https://images.skechers.com'

// Links look like /skechers-slip-ins-go-walk-flex---ojai/216333_BBK.html, where BBK is the colour
// No price: it isn't in the link, and we found no way for a web page to ask Skechers for it.
export default {
  name: 'Skechers',
  owns: host => /(^|\.)skechers\.com$/.test(host),
  // Pictures are filed under the style number and colour. A link without a colour has no picture.
  picture(url) {
    const code = url.pathname.match(/\/(\d{5,6}[A-Z]*_[A-Z0-9]+)\.html$/)?.[1]
    return code ? `${pictureHost}/image;width=auto%2Cformat=auto/${code}_DS_HERO_LG` : ''
  },
  pictureHost,
}
