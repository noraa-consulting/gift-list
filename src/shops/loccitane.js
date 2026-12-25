const pictureHost = 'https://www.loccitane.com'

// Links look like /en-us/almond-favorites-167617.html, or end in a code such as -01BK010K26.html
// No price: it isn't in the link, and we found no way for a web page to ask L'Occitane for it.
export default {
  name: 'L’Occitane',
  owns: host => /(^|\.)loccitane\.com$/.test(host),
  // Pictures are filed under the code at the end.
  picture(url) {
    const code = url.pathname.match(/-(\d{6}|\d{2}[A-Z0-9]{7,8})\.html$/)?.[1]
    return code ? `${pictureHost}/on/demandware.static/-/Sites-occ_master/default/large/${code}.png` : ''
  },
  pictureHost,
}
