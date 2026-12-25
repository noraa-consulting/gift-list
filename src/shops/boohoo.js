import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://mediahub.boohoo.com'

// Links look like /product/boohoo-christmas-beauty-stocking-gift-set-worth-200_ydd26213?colour=multi
// No price: it isn't in the link, and we found no way for a web page to ask Boohoo for it.
export default {
  name: 'Boohoo',
  owns: host => /(^|\.)boohoo\.com$/.test(host),
  title(parts) {
    const at = parts.indexOf('product')
    return at >= 0 && parts[at + 1] ? wordsIn(parts[at + 1].replace(/_p-[\w-]+$/, '')) : [] // some end in a long code after _p-
  },
  // Pictures are filed under the code at the end and the colour. Without the colour there is only a stand-in.
  picture(url) {
    const code = url.pathname.match(/_([a-z]{3}\d{5,})\/?$/)?.[1], colour = url.searchParams.get('colour')
    return code && colour ? `${pictureHost}/${code}_${encodeURIComponent(colour)}_xl` : ''
  },
  pictureHost,
  anonymous: true,
}
