import { wordsIn } from '../../public/linkname.js'

// Links look like /product/datorer-kontor/datorer/laptop/hp-barbar-dator-15/1058450: categories, then the name, then a number.
// No picture or price: pictures are filed under a code that isn't in the link, and Elgiganten turned our questions away, so we couldn't check for another way.
export default {
  name: 'Elgiganten',
  owns: host => /(^|\.)elgiganten\.(se|dk)$/.test(host),
  title: parts => wordsIn(parts.at(-2) ?? '', { codes: true }),
}
