// No picture or price: they aren't in the link, and we found no way for a web page to ask Kuaishou for them. See “Shops” in DESIGN.md.
// No name: links here lead to videos or carry only a number, so any words in them aren't one.
export default {
  name: 'Kuaishou',
  owns: host => /(^|\.)(kuaishou|kwaixiaodian)\.com$/.test(host),
  title: () => [],
}
