const pictureHosts = ['https://static.mercdn.net', 'https://u-mercari-images.mercdn.net'] // Japan, United States

// Links look like jp.mercari.com/item/m61984807829 or www.mercari.com/us/item/m79134649079/, so they have no name.
export default {
  name: 'Mercari',
  owns: host => /(^|\.)mercari\.com$/.test(host),
  title: () => [],
  // Pictures are filed under the item's number. This isn't a documented feature, so it could stop working.
  picture(url) {
    const number = url.pathname.match(/\/item\/(m\d{9,})(?=\/|$)/)?.[1]
    if (!number) return ''
    if (url.hostname === 'jp.mercari.com') return `${pictureHosts[0]}/item/detail/orig/photos/${number}_1.jpg`
    return url.pathname.startsWith('/us/') ? `${pictureHosts[1]}/photos/${number}_1.jpg` : ''
  },
  pictureHost: pictureHosts,
}
