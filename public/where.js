// Where things are. To host your own, change these, and the matching addresses in _headers.
export const HOME = 'https://gift-list.noraa-consulting.workers.dev'
// HOME's public signing key. It's how a new device tells our seals from someone else's when HOME can't be reached.
export const HOST = 'f684de8067566278b4e7b58d8cd8b64594ea403490c670a0cb7dd4d62823df8f'
// The same page on somebody else's computers (GitHub's), for when HOME can't be reached. Links work at both: only the part before the # differs.
export const COPY = 'https://noraa-consulting.github.io/gift-list/'
// Meeting points run by other people. Used only while HOME can't be reached. Any one that works is enough. See relay/README.md.
export const RELAYS = ['wss://nos.lol', 'wss://relay.primal.net', 'wss://nostr.mom', 'wss://offchain.pub', 'wss://relay.snort.social', 'wss://relay.nostr.net']

// How long our site must be gone before devices step in, and how often they look. Milliseconds.
export const PATIENCE = 15_000, LOOK_EVERY = 20_000

export const onCopy = globalThis.location?.origin === new URL(COPY).origin
export const server = onCopy ? HOME : ''
