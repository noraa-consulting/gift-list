// Links look like /goods/GoodsDetail.jsp?i_code=10005568, with only a number
// No name, picture or price: the link has only a number, and momo turned our question away, so we couldn't check for another way.
export default {
  name: 'momo購物網',
  owns: host => /(^|\.)momoshop\.com\.tw$/.test(host),
  title: () => [],
}
