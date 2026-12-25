import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://pictures.abebooks.com'

// A book's page is /9780141439518/Pride-Prejudice-Jane-Austen-0141439513/plp, and one seller's copy is /Pride-Prejudice-Austen-Jane/31456445077/bd
// The author is part of the name, and small words such as "and" are left out.
// No price: it isn't in the link, and we found no way for a web page to ask AbeBooks for it. See “Shops” in DESIGN.md.
export default {
  name: 'AbeBooks',
  owns: host => /(^|\.)(abebooks\.(com|co\.uk|de|fr|it)|iberlibro\.com)$/.test(host),
  title(parts) {
    const end = parts.at(-1)
    return end === 'plp' ? wordsIn(parts.at(-2) ?? '') : end === 'bd' ? wordsIn(parts.at(-3) ?? '') : []
  },
  // Covers are filed under the book's number, its ISBN. This isn't a documented feature, so it could stop working.
  picture(url) {
    const isbn = url.pathname.match(/\/(97[89]\d{10})(?=\/|$)/)?.[1]
    return isbn ? `${pictureHost}/isbn/${isbn}.jpg` : ''
  },
  pictureTip: 'This AbeBooks link is for one seller’s copy, so we’ll show a drawing. A link to the book’s main page, with its 13-digit number (its ISBN), gets a picture.',
  pictureHost,
  anonymous: true,
}
