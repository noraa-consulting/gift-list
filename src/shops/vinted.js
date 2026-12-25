import { wordsIn } from '../../public/linkname.js'

// Links look like /items/5643244269-nike-hoodie
// No picture or price: they aren't in the link, and we found no way for a web page to ask Vinted for them. See “Shops” in DESIGN.md.
export default {
  name: 'Vinted',
  owns: host => /(^|\.)vinted\.(com|co\.uk|at|be|bg|cz|de|dk|ee|es|fi|fr|gr|hr|hu|ie|it|lt|lu|lv|nl|pl|pt|ro|se|si|sk)$/.test(host),
  title: parts => wordsIn(parts[parts.indexOf('items') + 1]?.match(/^\d+-(.+)$/)?.[1] ?? ''),
}
