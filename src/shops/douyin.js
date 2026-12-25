export default {
  name: 'Douyin',
  owns: host => /(^|\.)(douyin|jinritemai)\.com$/.test(host),
  title: () => [], // links here lead to videos or carry only a number, so any words in them aren't a name
}
