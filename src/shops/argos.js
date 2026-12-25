// Links look like /product/7784068
// No name, picture or price: the link has only a number, and Argos answers other sites with a check for robots or an error.
export default {
  name: 'Argos',
  owns: host => /(^|\.)argos\.co\.uk$/.test(host),
}
