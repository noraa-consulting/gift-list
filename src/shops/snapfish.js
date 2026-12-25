import { wordsIn } from '../../public/linkname.js'

// Links look like /photo-coffee-mug-11-oz, or /p/drinkware/photo-coffee-mug/… where the name follows the category.
// No picture or price: they aren't in the link, and Snapfish turned our questions away, so we couldn't check for another way.
export default {
  name: 'Snapfish',
  owns: host => /(^|\.)snapfish\.com$/.test(host),
  title(parts) {
    const p = parts.indexOf('p')
    return wordsIn((p >= 0 ? parts[p + 2] : parts.at(-1)) ?? '')
  },
}
