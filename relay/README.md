# Host a gift list relay

A relay is a meeting place. When the main site can't be reached, visitors' devices use relays to pass each other pieces of a list. Notes are encrypted, and a relay stores none of them. Whoever runs one can see visitors' internet addresses and when notes pass, but not which list they're about.

It's a standard Nostr relay (NIP-01 and NIP-11) that only carries this app's notes. It runs as one Cloudflare Worker with one Durable Object.

1. Download this project and run `npm install`.
2. Try it on your computer: `npx wrangler dev -c relay/wrangler.jsonc`
3. Sign in to your own Cloudflare account: `npx wrangler login`
4. Publish it: `npx wrangler deploy -c relay/wrangler.jsonc`

To let it act as a witness for who picked a gift first, also give it a secret of 64 random hex characters: `npx wrangler secret put RELAY_KEY -c relay/wrangler.jsonc`

Its address is the one Cloudflare prints, starting with `wss://` instead of `https://`.

To make your own copy of the gift list use it, add the address to `RELAYS` in `public/where.js` and to `connect-src` in `public/_headers`.
