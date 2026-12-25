// Links carry only the product's number, such as /item.htm?id=996951010784, so there's no name to read.
export default {
  name: 'Tmall',
  owns: host => /(^|\.)tmall\.(com|hk)$/.test(host),
}
