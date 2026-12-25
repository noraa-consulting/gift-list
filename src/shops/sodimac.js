import { wordsIn } from '../../public/linkname.js'

// Links look like /sodimac-cl/articulo/110290107/1.25-x-3-m-Malla-mosquitera-blanca/110290110
// No picture or price: pictures are filed under a number that isn't in the link, and Sodimac doesn't let other sites read its pages.
export default {
  name: 'Sodimac',
  owns: host => /(^|\.)sodimac\.cl$/.test(host),
  title(parts) {
    const at = parts.indexOf('articulo')
    return at >= 0 ? wordsIn(parts[at + 2] ?? '', { codes: true }) : []
  },
}
