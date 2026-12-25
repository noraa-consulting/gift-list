// Links look like /p/toteme-leather-day-tote-bag-prod284690037
// No picture or price: they aren’t in the link, and Neiman Marcus answers other sites with a check for robots or an error.
export default {
  name: 'Neiman Marcus',
  owns: host => /(^|\.)neimanmarcus\.com$/.test(host),
}
