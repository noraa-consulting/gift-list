// Links look like /p/gemini-fine-fragrance-mist-028032784
// No picture or price: they aren’t in the link, and Bath & Body Works doesn’t let other sites read its pages.
export default {
  name: 'Bath & Body Works',
  owns: host => /(^|\.)bathandbodyworks\.com$/.test(host),
}
