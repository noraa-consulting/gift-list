import { shopify } from './shopify.js'

// Links look like /products/osmo-pocket-3-magnetic-nd-filters-set, on DJI's US store, which runs on Shopify.
export default shopify({ name: 'DJI', host: 'us.store.dji.com' })
