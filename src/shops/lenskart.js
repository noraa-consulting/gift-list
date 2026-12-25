import { wordsIn } from '../../public/linkname.js'
import { askPage } from './page.js'

const pictureHost = ['https://static5.lenskart.com', 'https://static1.lenskart.com', 'https://static.lenskart.com']

// Links look like /en-us/john-jacobs-jj-e13729-full-rim-c1-eyeglasses.html
export default {
  name: 'Lenskart',
  owns: host => /(^|\.)lenskart\.com$/.test(host),
  title(parts) {
    const words = wordsIn(parts.at(-1) ?? '')
    // some links say the make twice
    return words[0] === words[2] && words[1] === words[3] ? words.slice(2) : words
  },
  ask: askPage(url => /\.html$/.test(url.pathname), pictureHost),
  askHost: 'https://www.lenskart.com',
  pictureHost,
}
