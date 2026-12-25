// Links look like /a11027877/Harry-Potter-Tome-1, or /mp35327005/Avizar-Casque-Audio/w-4 from other sellers
// No picture or price: they aren't in the link, and we found no way for a web page to ask Fnac for them. See “Shops” in DESIGN.md.
export default {
  name: 'Fnac',
  owns: host => /(^|\.)fnac\.(com|be|ch|es|pt)$/.test(host),
}
