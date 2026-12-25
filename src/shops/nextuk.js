// Links look like /style/su978429/v36549, with only numbers
// No name, picture or price: the link has only numbers, and Next turned our questions away, so we couldn't check for more.
export default {
  name: 'Next',
  owns: host => /(^|\.)next\.(co\.uk|us)$/.test(host),
}
