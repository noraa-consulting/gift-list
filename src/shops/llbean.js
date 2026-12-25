import { wordsIn } from '../../public/linkname.js'

// Links look like /llb/shop/20011143?page=Yeti-Rambler-Flip-Bottle-26-oz
// No picture or price: they aren't in the link, and L.L.Bean doesn't let other sites read its pages.
export default {
  name: 'L.L.Bean',
  owns: host => /(^|\.)llbean\.com$/.test(host),
  // The name is after "page=", so we move it to the end of the path, where titles are read from.
  open(url) {
    const page = url.searchParams.get('page')
    return page && /^\/llb\/shop\/\d+$/.test(url.pathname) ? new URL(`${url.pathname}/${encodeURIComponent(page)}`, url) : url
  },
  title(parts) {
    return parts[1] === 'shop' && parts[3] ? wordsIn(parts[3], { codes: true }) : []
  },
}
