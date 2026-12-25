// Links look like /producto/2019511/eau-de-toilette-original-penguin-denim-100-ml-para-hombre
// No picture or price: pictures have a different number from the link, and Sears México doesn't let other sites read its pages.
export default {
  name: 'Sears México',
  owns: host => /(^|\.)sears\.com\.mx$/.test(host),
}
