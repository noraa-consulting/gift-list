// Links look like /product/index/id/619001/
// No name, picture or price: the link has only a number, and Детский мир doesn’t answer other sites.
export default {
  name: 'Детский мир',
  owns: host => /(^|\.)detmir\.ru$/.test(host),
  title: () => [], // only /product/index/id/ and a number
}
