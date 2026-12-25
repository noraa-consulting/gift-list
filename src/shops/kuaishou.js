export default {
  name: 'Kuaishou',
  owns: host => /(^|\.)(kuaishou|kwaixiaodian)\.com$/.test(host),
  title: () => [], // links here lead to videos or carry only a number, so any words in them aren't a name
}
