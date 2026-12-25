import { wordsIn } from '../../public/linkname.js'

// Links look like /shopping/women/apc-astra-leather-shoulder-bag-item-20808883.aspx
export default {
  name: 'Farfetch',
  owns: host => /(^|\.)farfetch\.com$/.test(host),
  title: parts => wordsIn(parts.at(-1)?.match(/^(.+)-item-\d+\.aspx$/)?.[1] ?? '', { codes: true }),
}
