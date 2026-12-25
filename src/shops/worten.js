import { wordsIn } from '../../public/linkname.js'

// Links look like /produtos/auscultadores-sony-preto-7588185, or /productos/ in Spain
export default {
  name: 'Worten',
  owns: host => /(^|\.)worten\.(pt|es)$/.test(host),
  title(parts) {
    const name = parts[parts.findIndex(p => /^produc?tos$/.test(p)) + 1] ?? ''
    if (!/-\d{5,}$/.test(name)) return [] // a list of products
    return wordsIn(name.replace(/(-mrkean)?-\d+$/, ''), { codes: true }) // other sellers' products end in "mrkean" and a barcode
  },
  // No pictures or prices: the link has neither, and Worten doesn't let other sites read its pages.
}
