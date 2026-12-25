// The shops we know something special about. Links from any other shop still work, using general rules.
//
// To add one, write a file like target.js, list it here, write its examples in test/shops/ and run `npm run shops`.
// That makes public/shops.js, the one file the page loads, and lets the page contact the shop (in public/_headers).
// Only `name` and `owns` are required:
//   name         what people call the shop
//   owns(host)   is this web address theirs?
//   open(url)    the real product link, if this one wraps another
//   title(parts) the words of the gift's name, from the pieces of the link's path. Leave it out if the general rules do well
//   picture(url) the address of the product's picture, or ''
//   pictureTip   what to tell people when a link from this shop doesn't lead to a picture
//   pictureHost  where those pictures live. A list if there are several
//   anonymous    true if that place lets pictures be asked for without cookies (it sends access-control-allow-origin)
//
// Prices are never in a link, so they only come from shops that let a web page ask them about a product. Those have:
//   ask(url)     asks the shop, and gives back { name, picture, price } or null. See shopify.js, and asPrice in price.js
//   askHost      the address it asks. A list if there are several
// Asking only ever happens on the list maker's own device, when they add a gift. It must never go through our server.
import amazon from './amazon.js'
import bestbuy from './bestbuy.js'
import darntough from './darntough.js'
import target from './target.js'

export const shops = [amazon, bestbuy, darntough, target]
