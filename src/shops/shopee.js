import { wordsIn } from '../../public/linkname.js'


// Links look like /Wireless-Earphone-TWS-5.0-i.164763802.5928691941, where the end is the seller's number and the product's
export default {
  name: 'Shopee',
  owns: host => /(^|\.)shopee\.(sg|co\.id|com\.my|ph|co\.th|vn|tw|com\.br|com\.mx|com\.co|cl)$/.test(host),
  title: parts => wordsIn(parts.map(p => p.match(/^(.+)-i\.\d+\.\d+$/)?.[1]).find(Boolean) ?? '', { codes: true }),
}
