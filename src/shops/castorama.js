import { wordsIn } from '../../public/linkname.js'

// Links look like /detergent-oxygen-boost-bissell-contenance-1-litre/0011120185942_CAFR.prd, and categories end in cat_id_0008508.cat
// No picture or price: pictures' addresses end differently from one product to another, and Castorama's product pages don't let other sites read them.
export default {
  name: 'Castorama',
  owns: host => /(^|\.)castorama\.(fr|pl)$/.test(host),
  title: parts => wordsIn(parts.at(-2) ?? ''),
}
