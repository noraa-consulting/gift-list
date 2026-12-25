// One company, two shops. Links look like /en/s1/product/sony-wh-1000xm4-wireless-headphones-13366514
export default {
  name: 'Digitec Galaxus',
  owns: host => /(^|\.)(digitec\.ch|galaxus\.(ch|de|at|fr|it|nl|be|eu))$/.test(host),
  // No pictures or prices: the link has neither, and we couldn't get an answer from the shop to see if it can be asked.
}
