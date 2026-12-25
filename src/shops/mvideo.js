// Links look like /products/smartfon-xiaomi-15-12-256gb-black-400426766
// No picture or price: they aren't in the link, and M.Video didn't answer our questions, so we couldn't check.
export default {
  name: 'М.Видео',
  owns: host => /(^|\.)mvideo\.ru$/.test(host),
}
