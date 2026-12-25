import { wordsIn } from '../../public/linkname.js'

// Links look like /nav/achat/petit_electromenager/aspirateur_balai/dyson_v12_origin.html
export default {
  name: 'Darty',
  owns: host => /(^|\.)darty\.com$/.test(host),
  title(parts) {
    const name = parts.at(-1) ?? ''
    // Some end in only a brand and a stock number, such as dyson_476547-01.html, and "marque__" pages list a whole brand.
    return !/\.html$/.test(name) || /_\d{5,}(-\d+)?\.html$/.test(name) || name.includes('__') ? [] : wordsIn(name, { codes: true })
  },
  // No pictures or prices: the link has neither, and Darty doesn't let other sites read its pages.
}
