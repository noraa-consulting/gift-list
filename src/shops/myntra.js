import { wordsIn } from '../../public/linkname.js'

// Links look like /tshirts/roadster/roadster-men-navy-blue-solid-t-shirt/2275366/buy
export default {
  name: 'Myntra',
  owns: host => /(^|\.)myntra\.com$/.test(host),
  title: parts => wordsIn(parts[parts.findIndex(p => /^\d{5,}$/.test(p)) - 1] ?? '', { codes: true }),
}
