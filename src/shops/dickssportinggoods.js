// Links look like /p/dsg-techgrip-official-basketball-22qyfudsgtchgrpblbkb/22qyfudsgtchgrpblbkb
// No picture or price: they aren't in the link, and Dick's turned our questions away, so we couldn't check for another way.
export default {
  name: 'Dick’s Sporting Goods',
  owns: host => /(^|\.)dickssportinggoods\.com$/.test(host),
}
