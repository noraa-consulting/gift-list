// Links look like /buscopan-composto-gotas-20ml-1058271.html
// No picture or price: they aren't in the link, and we found no way for a web page to ask Drogasil for them.
export default {
  name: 'Drogasil',
  owns: host => /(^|\.)drogasil\.com\.br$/.test(host),
}
