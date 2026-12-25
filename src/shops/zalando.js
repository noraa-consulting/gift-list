import { wordsIn } from '../../public/linkname.js'

// Links look like /nike-sportswear-air-force-1-trainers-whiteblack-ni112o0h3-a11.html, where the end is the product's code
// No picture or price: they aren't in the link, and we found no way for a web page to ask Zalando for them. See “Shops” in DESIGN.md.
export default {
  name: 'Zalando',
  owns: host => /(^|\.)zalando\.(com|co\.uk|at|be|bg|ch|cz|de|dk|ee|es|fi|fr|gr|hr|hu|ie|it|lt|lu|lv|nl|no|pl|pt|ro|se|si|sk)$/.test(host),
  title: parts => wordsIn(parts.at(-1)?.match(/^(.+)-[a-z\d]{9}-[a-z\d]{3}\.html$/i)?.[1] ?? '', { codes: true }),
}
