import { wordsIn } from '../../public/linkname.js'

const code = /-(mpg)?(\d{6,})\.html$/
const pictureHosts = { 'com.ng': 'https://ng.jumia.is', 'co.ke': 'https://ke.jumia.is', ma: 'https://ma.jumia.is' }

// Links look like /oraimo-20000mah-powerbank-381393955.html, or end in -mpg465342.html for one with several sellers
// No price: it isn't in the link, and we found no way for a web page to ask Jumia for it. See “Shops” in DESIGN.md.
export default {
  name: 'Jumia',
  owns: host => /(^|\.)jumia\.(com\.ng|co\.ke|com\.eg|com\.gh|ma|ci|sn|ug|dz)$/.test(host),
  title: parts => wordsIn(parts.find(p => code.test(p))?.replace(code, '') ?? '', { codes: true }),
  // Pictures are filed under the product's number written backwards: 381393955 is 55/9393183. Only checked in these three countries.
  // This isn't a documented feature, so it could stop working.
  picture(url) {
    const [, group, number] = url.pathname.match(code) ?? [], host = pictureHosts[url.hostname.split('jumia.')[1]]
    if (!host || !number || group) return ''
    const back = [...number].reverse().join('')
    return `${host}/unsafe/fit-in/500x500/filters:fill(white)/product/${back.slice(0, 2)}/${back.slice(2)}/1.jpg`
  },
  pictureHost: Object.values(pictureHosts),
}
