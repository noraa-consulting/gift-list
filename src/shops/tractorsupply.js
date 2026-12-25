// Links look like /tsc/product/4health-puppy-formula-dog-food-35-lb-bag, which the general rules read well.
// No picture or price: they aren't in the link, and Tractor Supply didn't answer our questions, so we couldn't check.
export default {
  name: 'Tractor Supply',
  owns: host => /(^|\.)tractorsupply\.com$/.test(host),
}
