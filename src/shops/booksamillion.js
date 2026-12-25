// Links look like /p/Fourth-Wing/Rebecca-Yarros/9781649374042
// No picture or price: Books-A-Million turned our questions away, so we couldn’t check for them.
export default {
  name: 'Books-A-Million',
  owns: host => /(^|\.)booksamillion\.com$/.test(host),
}
