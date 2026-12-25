// Links look like /lenovo-ideapad-slim-3-13-nesil-core-i5-13420h-16gb-512gb-ssd-16inc-w11.html, which the general rules read well.
// No picture or price: they aren't in the link, and Vatan Bilgisayar turned our questions away, so we couldn't check.
export default {
  name: 'Vatan Bilgisayar',
  owns: host => /(^|\.)vatanbilgisayar\.com$/.test(host),
}
