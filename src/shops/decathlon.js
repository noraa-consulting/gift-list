import { shopify } from './shopify.js'

const us = shopify({ name: 'Decathlon', host: 'decathlon.com', at: 'www.decathlon.com' })

// Only the American shop runs on Shopify. The others have links like /p/tente-dome-de-trekking-2-places-mt900/_/R-p-301558
// No picture or price: they aren't in the link, and we found no way for a web page to ask Decathlon for them. See “Shops” in DESIGN.md.
export default {
  ...us,
  owns: host => us.owns(host) || /(^|\.)decathlon\.(fr|be|de|at|ch|es|it|pt|nl|ie|pl|cz|sk|hu|ro|bg|hr|si|se|ca|in|sg|my|ph|vn|co\.uk|co\.jp|co\.kr|co\.id|com\.au|com\.br|com\.co|com\.hk|com\.mx|com\.tr)$/.test(host),
  ask: async url => us.owns(url.hostname) ? us.ask(url) : null,
}
