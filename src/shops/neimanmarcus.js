// Links look like /p/toteme-leather-day-tote-bag-prod284690037
// No picture or price: Neiman Marcus turned our questions away, so we couldn’t check whether the link leads to either.
export default {
  name: 'Neiman Marcus',
  owns: host => /(^|\.)neimanmarcus\.com$/.test(host),
}
