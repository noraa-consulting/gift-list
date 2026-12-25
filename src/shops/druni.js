// Links look like /eau-de-parfum-euphoria-signature-calvin-klein-mujer
// No picture or price: they aren’t in the link, and Druni doesn’t let other sites ask it about a product.
export default {
  name: 'Druni',
  owns: host => /(^|\.)druni\.es$/.test(host),
}
