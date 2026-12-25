// Links look like /pyjama-2-pieces-en-polaire-vert_P3541227C3541230
// No picture or price: they aren’t in the link, and Kiabi answers other sites with a check for robots or an error.
export default {
  name: 'Kiabi',
  owns: host => /(^|\.)kiabi\.com$/.test(host),
}
