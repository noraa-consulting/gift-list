import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://images-us.bookshop.org'

// Links look like /p/books/where-i-belong-j-daniels/c37f2fb5b1bfad85?ean=9781970127317
// No price: it isn't in the link, and we found no way for a web page to ask Bookshop.org for it.
export default {
  name: 'Bookshop.org',
  owns: host => /(^|\.)bookshop\.org$/.test(host),
  title(parts) {
    const books = parts.indexOf('books')
    return books >= 0 && parts[books + 1] ? wordsIn(parts[books + 1]) : []
  },
  // Covers are filed under the book's 13-digit number, when the link has it.
  picture(url) {
    const ean = url.searchParams.get('ean')
    return /^\d{13}$/.test(ean) ? `${pictureHost}/ingram/${ean}.jpg?width=600` : ''
  },
  pictureHost,
}
