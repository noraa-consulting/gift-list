import { wordsIn } from '../../public/linkname.js'


// Links look like /items/5643244269-nike-hoodie
export default {
  name: 'Vinted',
  owns: host => /(^|\.)vinted\.(com|co\.uk|at|be|bg|cz|de|dk|ee|es|fi|fr|gr|hr|hu|ie|it|lt|lu|lv|nl|pl|pt|ro|se|si|sk)$/.test(host),
  title: parts => wordsIn(parts[parts.indexOf('items') + 1]?.match(/^\d+-(.+)$/)?.[1] ?? ''),
}
