import { wordsIn } from '../../public/linkname.js'

// Links look like /p/-/kirkland-signature-mens-jogger/4201012563, or older /kirkland-signature-cutlery-clear-360-count.product.100116723.html
// No picture or price: they aren’t in the link, and Costco doesn’t let other sites read its pages.
export default {
  name: 'Costco',
  owns: host => /(^|\.)costco\.(com|ca)$/.test(host),
  // Without this the “-” would hide the name after it.
  open: url => new URL(url.href.replace('/p/-/', '/p/')),
  title(parts) {
    const part = parts[0] === 'p' ? parts[1] : parts.at(-1)?.split('.product.')[0]
    return part ? wordsIn(part) : []
  },
}
