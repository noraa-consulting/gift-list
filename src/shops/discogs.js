import { wordsIn } from '../../public/linkname.js'

// Links look like /release/416621-Pink-Floyd-The-Dark-Side-Of-The-Moon
export default {
  name: 'Discogs',
  owns: host => /(^|\.)discogs\.com$/.test(host),
  title(parts) {
    const name = parts[parts.findIndex(p => p === 'release' || p === 'master') + 1] ?? ''
    return /^\d+-/.test(name) ? wordsIn(name.replace(/^\d+-/, ''), { codes: true }) : [] // numbers here can be the title, such as 1984
  },
  // No pictures or prices: Discogs only answers questions from people with a key.
}
