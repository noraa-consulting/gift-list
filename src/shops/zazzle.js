import { askPage } from './page.js'

const pictureHost = 'https://rlv.zcache.com'

// Links look like /make_it_yours_custom_photo_glass_ornament-256932595919912109
export default {
  name: 'Zazzle',
  owns: host => /(^|\.)zazzle\.com$/.test(host),
  ask: askPage(url => /-\d{15,}$/.test(url.pathname), pictureHost),
  askHost: 'https://www.zazzle.com',
  pictureHost,
}
