import { wordsIn } from '../../public/linkname.js'

// Links look like /christmas-decorations/.../silver---glitter-pine-pinecone-pick/p/80943076
// No picture or price: pictures are named with a second number and a date that aren't in the link, and Hobby Lobby doesn't let other sites read its pages.
export default {
  name: 'Hobby Lobby',
  owns: host => /(^|\.)hobbylobby\.com$/.test(host),
  title(parts) {
    const p = parts.lastIndexOf('p') // the name comes just before it
    return p > 0 ? wordsIn(parts[p - 1], { codes: true }) : []
  },
}
