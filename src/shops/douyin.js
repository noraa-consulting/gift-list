// No picture or price: they aren't in the link, and we found no way for a web page to ask Douyin for them. See “Shops” in DESIGN.md.
export default {
  name: 'Douyin',
  owns: host => /(^|\.)(douyin|jinritemai)\.com$/.test(host),
  title: () => [], // links here lead to videos or carry only a number, so any words in them aren't a name
}
