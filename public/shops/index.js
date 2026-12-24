// The shops we know something special about. Links from any other shop still work, using general rules.
//
// To add one, write a file like target.js and list it here. Only `name` and `owns` are required:
//   name         what people call the shop
//   owns(host)   is this web address theirs?
//   open(url)    the real product link, if this one wraps another
//   title(parts) the words of the gift's name, from the pieces of the link's path
//   picture(url) the address of the product's picture, or ''
//   pictureTip   what to tell people when a link from this shop doesn't lead to a picture
//   pictureHost  where those pictures live. Also add it to img-src in _headers (a test checks this)
//   anonymous    true if that place lets pictures be asked for without cookies (it sends access-control-allow-origin)
//
// Some shops let a web page ask them about a product. Those have these instead of title and picture (see shopify.js):
//   ask(url)     asks the shop, and gives back { name, picture } or null
//   askHost      the address it asks. Also add it to connect-src in _headers (a test checks this)
// Asking only ever happens on the list maker's own device, when they add a gift. It must never go through our server.
import amazon from './amazon.js'
import bestbuy from './bestbuy.js'
import darntough from './darntough.js'
import target from './target.js'

export const shops = [amazon, bestbuy, darntough, target]
