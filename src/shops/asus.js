import { wordsIn } from '../../public/linkname.js'

// Links look like /laptops/for-home/zenbook/asus-zenbook-14-ux3480-qualcomm/, sometimes with /techspec/ after it
// No picture or price: they aren't in the link, and we found no way for a web page to ask ASUS for them.
export default {
  name: 'ASUS',
  owns: host => /(^|\.)asus\.com$/.test(host),
  title: parts => wordsIn(parts.findLast(p => !/^(techspec|spec|review|overview|gallery|where-to-buy|helpdesk\w*)$/i.test(p)) ?? '', { codes: true }),
}
