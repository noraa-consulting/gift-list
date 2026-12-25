// Links look like /departments/outdoor-living/grills-and-smokers/charcoal-grills/8105207 or /p/F008733
// No name, picture or price: the link has only a number, and Ace Hardware doesn’t let other sites read its pages.
export default {
  name: 'Ace Hardware',
  owns: host => /(^|\.)acehardware\.com$/.test(host),
  title: () => [], // the words in a link are the department, not the product
}
