// Links look like https://row.burberry.com/burberry-touch-eau-de-toilette-50ml-p34546241
// No picture or price: they aren’t in the link, and Burberry doesn’t let other sites read its product pages.
export default {
  name: 'Burberry',
  owns: host => /^(([a-z]{2}|row|www)\.)?burberry\.com$/.test(host),
}
