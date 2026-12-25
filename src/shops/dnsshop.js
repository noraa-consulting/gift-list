import { wordsIn } from '../../public/linkname.js'

// Links look like /product/c18f8cca126130b1/43-smartfon-dns-s4502-4-gb-cernyj/
// No picture or price: they aren’t in the link, and DNS didn’t answer us, so we couldn’t check.
export default {
  name: 'DNS',
  owns: host => /(^|\.)dns-shop\.ru$/.test(host),
  // Model numbers such as s4502 are part of the name.
  title: parts => parts[0] === 'product' && parts[2] ? wordsIn(parts[2], { codes: true }) : [],
}
