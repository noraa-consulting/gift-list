import { wordsIn } from '../../public/linkname.js'

// Links look like /i/greeting-card/Shai-Hulud-The-Sandworm-by-7115/96965777/qjsu
// No picture or price: they aren't in the link, and Redbubble doesn't let other sites read its pages.
export default {
  name: 'Redbubble',
  owns: host => /(^|\.)redbubble\.com$/.test(host),
  title(parts) {
    // The design's name, without who made it, and then what it's printed on
    const i = parts.indexOf('i'), [kind, slug] = i < 0 ? [] : parts.slice(i + 1)
    return slug ? wordsIn(`${slug.replace(/-by-(?!.*-by-).*$/, '')}-${kind}`, { codes: true }) : []
  },
}
