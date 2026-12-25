// Links look like /de/a/rivendell-lego-set-1299595938/
export default {
  name: 'Ricardo',
  owns: host => /(^|\.)ricardo\.ch$/.test(host),
  // No picture or price: the link has neither, and Ricardo doesn't let other sites read its pages.
}
