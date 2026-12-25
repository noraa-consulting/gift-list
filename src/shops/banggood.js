import { wordsIn } from '../../public/linkname.js'

// Links look like /Some-Backpack-Name-p-2035125.html
// No picture or price: they aren't in the link, and Banggood didn't answer us, so we couldn't check for another way.
export default {
  name: 'Banggood',
  owns: host => /(^|\.)banggood\.com$/.test(host),
  title(parts) {
    const slug = parts.at(-1)?.match(/^(.+)-p-\d+\.html$/)?.[1]
    return slug ? wordsIn(slug, { codes: true }) : []
  },
}
