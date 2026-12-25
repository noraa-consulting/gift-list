import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://g.christianbook.com'

// Links look like /jesus-calling/sarah-young/9781591451884/pd/451884
// No price: it isn't in the link, and we found no way for a web page to ask Christianbook for it.
export default {
  name: 'Christianbook',
  owns: host => /(^|\.)christianbook\.com$/.test(host),
  // The title comes first, before the author.
  title: parts => parts.indexOf('pd') > 0 || parts.includes('product-reviews') ? wordsIn(parts[0]) : [],
  picture(url) {
    const number = url.pathname.match(/\/(?:pd|product-reviews)\/(\d+)\/?$/)?.[1]
    return number ? `${pictureHost}/dg/product/web/f450/${number}.jpg` : ''
  },
  pictureHost,
}
