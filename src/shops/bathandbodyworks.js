// Links look like /p/gemini-fine-fragrance-mist-028032784
// No picture or price: Bath & Body Works turned our questions away, so we couldn’t check whether the link leads to either.
export default {
  name: 'Bath & Body Works',
  owns: host => /(^|\.)bathandbodyworks\.com$/.test(host),
}
