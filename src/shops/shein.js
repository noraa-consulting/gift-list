import { wordsIn } from '../../public/linkname.js'

// Links look like /Some-Dress-Name-p-28657136.html
// No picture or price: they aren't in the link, and SHEIN asked if we were a robot, so we couldn't check for another way.
export default {
  name: 'SHEIN',
  owns: host => /^((www|eur|asia|[a-z]{2})\.)?shein\.com$/.test(host), // each country has its own, such as us.shein.com
  title(parts) {
    const slug = parts.at(-1)?.match(/^(.+)-p-\d+\.html$/)?.[1]
    return slug ? wordsIn(slug, { codes: true }) : []
  },
}
