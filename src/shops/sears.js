import { wordsIn } from '../../public/linkname.js'

// Links look like /kenmore-bc4026-pet-friendly-vacuum-cleaner/p-A103016195
export default {
  name: 'Sears',
  owns: host => /(^|\.)sears\.com$/.test(host),
  title(parts) {
    const name = parts[parts.findIndex(p => /^p-\w+$/i.test(p)) - 1] ?? ''
    // Symbols are written as their code numbers: 174 is ®, unless it's counting pieces, and 8482 is ™.
    return wordsIn(name.replace(/-(8482|174(?!-(pc|piece)))(?=-|$)/g, ''), { codes: true })
  },
  // No pictures or prices: the link has neither, and Sears doesn't let other sites read its pages.
}
