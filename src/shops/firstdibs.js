import { wordsIn } from '../../public/linkname.js'

// Links look like /furniture/lighting/pendant-lights/ph5-pendant-lamp-poul-henningsen/id-f_5712933/
export default {
  name: '1stDibs',
  owns: host => /(^|\.)1stdibs\.com$/.test(host),
  title: parts => wordsIn(parts[parts.findIndex(p => /^id-\w+$/.test(p)) - 1] ?? '', { codes: true }),
  // No picture: their addresses have extra numbers that aren't in the link.
// No price: 1stDibs doesn't let other sites read its pages.
}
