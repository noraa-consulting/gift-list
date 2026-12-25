// Links look like /product/index/id/619001/
// No name, picture or price: the link has only a number, and Detmir didn’t answer us, so we couldn’t check for another way.
export default {
  name: 'Детский мир',
  owns: host => /(^|\.)detmir\.ru$/.test(host),
  title: () => [], // only /product/index/id/ and a number
}
