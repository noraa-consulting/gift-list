import { wordsIn } from '../../public/linkname.js'

// Links look like /online/Tablet/Surface-Pro-12--Type-Cover-pidMIFEP272296
// No picture or price: they aren't in the link, and Unieuro doesn't let other sites read its pages.
export default {
  name: 'Unieuro',
  owns: host => /(^|\.)unieuro\.it$/.test(host),
  title(parts) {
    const slug = parts.at(-1)?.match(/^(.+)-pid\w+$/)?.[1]
    return slug ? wordsIn(slug, { codes: true }) : []
  },
}
