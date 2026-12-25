import { wordsIn } from '../../public/linkname.js'

// Links look like /products/river-stone-coffee-table-prvw-vr~207545403
export default {
  name: 'Houzz',
  owns: host => /(^|\.)houzz\.com$/.test(host),
  title: parts => wordsIn(parts.find(p => /-prvw-vr~\d+$/.test(p))?.replace(/-prvw-vr~\d+$/, '') ?? '', { codes: true }),
}
