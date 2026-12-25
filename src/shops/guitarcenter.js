import { wordsIn } from '../../public/linkname.js'

// Links look like /Fender/Standard-Stratocaster-Electric-Guitar-3-Color-Sunburst-1500000447453.gc, the maker then the model
// No picture or price: they aren't in the link, and Guitar Center turned our question away, so we couldn't check for another way.
export default {
  name: 'Guitar Center',
  owns: host => /(^|\.)guitarcenter\.com$/.test(host),
  title(parts) {
    const model = parts.at(-1)?.match(/^(.+)-\d{10,}\.gc$/)?.[1]
    return model ? wordsIn([...parts.slice(0, -1), model].join('-'), { codes: true }) : []
  },
}
