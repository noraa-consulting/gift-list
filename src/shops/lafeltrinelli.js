import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://www.lafeltrinelli.it'

// Links look like /mio-regalo-inaspettato-ediz-speciale-libro-felicia-kingsley/e/9791224209188
// No price: it isn’t in the link, and Feltrinelli doesn’t let other sites read its pages.
export default {
  name: 'Feltrinelli',
  owns: host => /(^|\.)lafeltrinelli\.it$/.test(host),
  title: parts => parts[1] === 'e' ? wordsIn(parts[0]) : [],
  // Pictures are filed under the 13-digit number at the end.
  picture(url) {
    const number = url.pathname.match(/\/e\/(\d{13})\/?$/)?.[1]
    return number ? `${pictureHost}/images/${number}_0_0_536_0_75.jpg` : ''
  },
  pictureHost,
}
