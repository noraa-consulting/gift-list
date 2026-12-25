import { wordsIn } from '../../public/linkname.js'

// Links look like /detail/c/noco/the-noco-company-1000-amp-jump-starter/noc0/gb40, with the name third from the end
// No picture or price: they aren’t in the link, and O'Reilly Auto Parts answers other sites with a check for robots or an error.
export default {
  name: "O'Reilly Auto Parts",
  owns: host => /(^|\.)oreillyauto\.com$/.test(host),
  title(parts) {
    return parts[0] === 'detail' && parts.length > 4 ? wordsIn(parts.at(-3), { codes: true }) : []
  },
}
