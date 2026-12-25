// Links look like /item/itemView.ssg?itemId=1000056882562, with only a number
// No name, picture or price: the link has only a number, and SSG turned our question away, so we couldn't check for another way.
export default {
  name: 'SSG.COM',
  owns: host => /(^|\.)ssg\.com$/.test(host),
  title: () => [],
}
