import { wordsIn } from '../../public/linkname.js'

const pictureHost = 'https://cdn5.coppel.com'

// Links look like /pdp/muneca-para-peinados-con-accesorios-mkp-747528005
// No price: it isn't in the link, and we found no way for a web page to ask Coppel for it.
export default {
  name: 'Coppel',
  owns: host => /(^|\.)coppel\.com$/.test(host),
  // The end says who sells it and its number, which the name doesn't need.
  title: parts => parts[0] === 'pdp' && parts[1] ? wordsIn(parts[1].replace(/-(pm|mkp|pr)-\d+$/, '')) : [],
  picture(url) {
    const [, kind, number] = url.pathname.match(/^\/pdp\/[^/]+-(pm|mkp|pr)-(\d+)\/?$/) ?? []
    return number ? `${pictureHost}/${kind}/${number}-1.jpg` : ''
  },
  pictureHost,
}
