// Links look like /de/p/voltcraft-vma-3l-16-messadapter-...-dunkelgrau-rot-1693251.html
// No picture or price: pictures are in folders that are named differently from product to product, and Conrad doesn't let other sites read its pages.
export default {
  name: 'Conrad',
  owns: host => /(^|\.)conrad\.(de|at|ch)$/.test(host),
}
