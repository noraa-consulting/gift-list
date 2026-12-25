// Links look like /products/65752039-bluetooth-headphones. Some countries have their own ending, others a front part, such as en-us.desertcart.com
export default {
  name: 'Desertcart',
  owns: host => /(^|\.)desertcart\.(com|us|ae|in)$/.test(host),
  // No pictures or prices: the link has neither, and Desertcart doesn't let other sites read its pages.
}
