// Links look like /shop/y3/goods/75509596/
export default {
  name: 'ZOZOTOWN',
  owns: host => /(^|\.)zozo\.jp$/.test(host),
  title: () => [], // only numbers, never a name
}
