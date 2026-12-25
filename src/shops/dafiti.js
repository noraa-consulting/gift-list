// Links look like /Vestido-Tennis-Branco-1055453.html
// No picture or price: they aren't in the link, and we found no way for a web page to ask Dafiti for them. See “Shops” in DESIGN.md.
export default {
  name: 'Dafiti',
  owns: host => /(^|\.)dafiti\.(com\.br|com\.ar|com\.co|cl)$/.test(host),
}
