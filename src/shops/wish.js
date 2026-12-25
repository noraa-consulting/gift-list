import { shopify } from './shopify.js'

// Wish now runs on Shopify. Its older links, /product/… rather than /products/…, still give a name but nothing else.
export default shopify({ name: 'Wish', host: 'wish.com' })
