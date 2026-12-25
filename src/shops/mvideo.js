// Links look like /products/smartfon-xiaomi-15-12-256gb-black-400426766
// No picture or price: they aren’t in the link, and М.Видео doesn’t answer other sites.
export default {
  name: 'М.Видео',
  owns: host => /(^|\.)mvideo\.ru$/.test(host),
}
