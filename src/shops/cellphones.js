// Links look like /dien-thoai-samsung-galaxy-z-fold-8-ultra-512gb.html
// No picture or price: they aren’t in the link, and we found no way for a web page to ask CellphoneS for them.
export default {
  name: 'CellphoneS',
  owns: host => /(^|\.)cellphones\.com\.vn$/.test(host),
}
