// Links look like /product/frame-the-fringe-wool-coat-0400027197338.html
// No picture or price: they aren't in the link, and Saks Fifth Avenue answers other sites with a check for robots or an error.
export default {
  name: 'Saks Fifth Avenue',
  owns: host => /(^|\.)saksfifthavenue\.com$/.test(host),
}
