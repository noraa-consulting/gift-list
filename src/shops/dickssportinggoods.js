// Links look like /p/dsg-techgrip-official-basketball-22qyfudsgtchgrpblbkb/22qyfudsgtchgrpblbkb
// No picture or price: they aren't in the link, and Dick’s Sporting Goods answers other sites with a check for robots or an error.
export default {
  name: 'Dick’s Sporting Goods',
  owns: host => /(^|\.)dickssportinggoods\.com$/.test(host),
}
