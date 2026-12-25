import { shopify } from './shopify.js'

// Wish now runs on Shopify. Its older links, /product/… rather than /products/…, still give a name but nothing else.
// No picture or price: they aren't in the link, and we found no way for a web page to ask Wish for them. See “Shops” in DESIGN.md.
export default shopify({ name: 'Wish', host: 'wish.com' })
