// Links look like /product/7784068
// No name, picture or price: the link has only a number, and Argos turned our questions away, so we couldn't check for a picture or price.
export default {
  name: 'Argos',
  owns: host => /(^|\.)argos\.co\.uk$/.test(host),
}
