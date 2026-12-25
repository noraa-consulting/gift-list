import { wordsIn } from '../../public/linkname.js'

// Links look like /listings/100563096-stussy-stussy-ss-link-logo-varsity-jacket-size-l
export default {
  name: 'Grailed',
  owns: host => /(^|\.)grailed\.com$/.test(host),
  title(parts) {
    const name = (parts[parts.indexOf('listings') + 1] ?? '').match(/^\d+-(.+)/)?.[1] ?? ''
    // The brand comes first, and "other" when there isn't one. Sellers often write the brand again.
    return wordsIn(name.replace(/^other-/, '').replace(/^(.+)-\1(?=-)/, '$1'), { codes: true })
  },
  // No pictures or prices: the link has neither, and Grailed doesn't let other sites read its pages.
}
