import { wordsIn } from '../../public/linkname.js'

// Links look like /products/a1695-anker-power-bank-25000mah-165w
// No picture or price: they aren't in the link, and Anker doesn't let other sites read its pages.
export default {
  name: 'Anker',
  owns: host => /(^|\.)anker\.com$/.test(host),
  // The name starts with Anker's model code, such as a1695. Sizes such as 25000mAh are worth keeping.
  title: parts => parts.at(-2) === 'products' ? wordsIn(parts.at(-1).replace(/^[a-z]\d{4}-/i, ''), { codes: true }) : [],
}
