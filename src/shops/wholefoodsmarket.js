import { wordsIn } from '../../public/linkname.js'

// Links look like /Genji-Sushi-Platter-Classic-78-52/dp/B07NRD63XR
// No picture or price: Amazon's picture address for these codes gives a blank, and Whole Foods doesn't let other sites read its pages.
export default {
  name: 'Whole Foods Market',
  owns: host => /(^|\.)wholefoodsmarket\.com$/.test(host),
  title: parts => wordsIn(parts[parts.indexOf('dp') - 1] ?? ''),
}
