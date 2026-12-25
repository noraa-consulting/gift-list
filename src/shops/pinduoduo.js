// Links carry only the product's number, such as /goods.html?goods_id=2574921541, so there's no name to read.
export default {
  name: 'Pinduoduo',
  owns: host => /(^|\.)(pinduoduo|yangkeduo)\.com$/.test(host),
}
