import { wordsIn } from '../../public/linkname.js'

const code = /-[A-Z0-9]{3}-\d{4}-\d{3}$/

// Links look like /p/tenis-nike-revolution-8-masculino-preto+branco-SGL-0036-026
// No picture or price: they aren't in the link, and we found no way for a web page to ask Netshoes for them. See “Shops” in DESIGN.md.
export default {
  name: 'Netshoes',
  owns: host => /(^|\.)netshoes\.com\.br$/.test(host),
  title: ([kind, name = '']) => kind === 'p' ? wordsIn(name.replace(code, ''), { codes: true }) : [],
}
