import { wordsIn } from '../../public/linkname.js'

// Links look like /t/jordan-brooklyn-mens-oversized-fleece-pullover-hoodie-e9HjcDLe/IM8911-360
// No picture or price: they aren’t in the link. Nike’s product pages say one other site may read them, but it’s often not the one asking, so browsers refuse.
export default {
  name: 'Nike',
  owns: host => /(^|\.)nike\.com$/.test(host),
  // The words end in Nike's own eight-character code, which mixes small letters with capitals or numbers.
  title(parts) {
    const t = parts.indexOf('t')
    return t >= 0 && parts[t + 1] ? wordsIn(parts[t + 1].replace(/-(?=\w*[a-z])(?=\w*[A-Z0-9])\w{8}$/, ''), { codes: true }) : []
  },
}
