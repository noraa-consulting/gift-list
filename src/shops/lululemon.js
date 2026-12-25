import { wordsIn } from '../../public/linkname.js'

// Links look like /p/womens-leggings/Align-Pant-2/_/prod2020012, or /p/align-pant-2/i4goprzy85
// No picture or price: they aren't in the link, and Lululemon turned our questions away, so we couldn't check.
export default {
  name: 'Lululemon',
  owns: host => /^((www|shop)\.)?lululemon\.com$/.test(host),
  title(parts) {
    const p = parts.indexOf('p'), end = parts.indexOf('_')
    return p >= 0 ? wordsIn(parts[end > p ? end - 1 : p + 1] ?? '', { codes: true }) : []
  },
}
