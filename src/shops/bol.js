import { wordsIn } from '../../public/linkname.js'

// Links look like /nl/nl/p/lego-technic-mercedes-benz-42177/9300000175725335/. Belgium uses the same address.
export default {
  name: 'bol',
  owns: host => /(^|\.)bol\.com$/.test(host),
  title: parts => wordsIn(parts[parts.indexOf('p') + 1 || parts.length] ?? '', { codes: true }), // numbers here are part of the name, such as a Lego set's
}
