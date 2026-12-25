const pictureHost = 'https://item-shopping.c.yimg.jp'

// Links look like /live2/4548736143470.html: a store and its own code for the product.
// No name: the link has only codes, so there are no words to read.
// No price: it isn't in the link, and we found no way for a web page to ask Yahoo Shopping for it. See “Shops” in DESIGN.md.
export default {
  name: 'Yahoo! Shopping Japan',
  owns: host => /^((www|store)\.)?shopping\.yahoo\.co\.jp$/.test(host),
  title: () => [],
  // Pictures are filed under the store and that code. This isn't a documented feature, so it could stop working.
  picture(url) {
    if (url.hostname !== 'store.shopping.yahoo.co.jp') return ''
    const [, store, code] = url.pathname.match(/^\/([\w-]+)\/([\w-]+)\.html$/) ?? []
    // A store's own pages have names like these, and its categories are long codes such as a5efa5a4a5.
    if (!code || /^(search|info|guide|index)$/.test(code) || /^(?=.*[a-f])[\da-f]{8,}$/.test(code)) return ''
    return `${pictureHost}/i/l/${store}_${code}`
  },
  pictureTip: 'We can only find the picture from a link to the product’s own page in a store, so we’ll show a drawing.',
  pictureHost,
}
