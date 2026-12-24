# Gift list: how it works and why

Notes for running it, and raw material for a blog post.

## Run it
- `npm install`, then `npm start` and open http://localhost:8787
- Tests: `npm test` (rules and scrambling) and `npm run test:server` (attacks two real local servers)
- Accessibility check: `npm run test:a11y` opens all 22 screens at three widths and checks them with axe and Salesforce's Sa11y. `npm run test:all` runs every check.
- Put it online: `npx wrangler login`, then `npm run deploy`
- Pipeline: GitHub runs every check on each change, and publishes `main` if they all pass. See `.github/workflows/check-and-publish.yml`

## The idea
A gift list anyone can make and share with one link. No sign-up, no ads, no commission, and whoever runs the server can't read the lists. The people using it should never need to know how any of that works.

## How it works
| Piece | What it does |
|---|---|
| Cloudflare Worker | Serves the page and passes requests on |
| One Durable Object per list | Stores that list's entries and handles one save at a time |
| The browser | Creates the keys, scrambles, unscrambles, signs and checks everything |

**Two links.** The part of a link after `#` is never sent to a server, so that is where the secrets live.
- *Link for friends and family* (`#list-…`): the list owner's public key plus a random-looking 16-byte reading secret.
- *Your own link* (`#edit-…`): the owner's private key. The reading secret is derived from it, so this one link is enough to recover everything.

After the own link is opened, the page swaps the address bar to the friends link, so copying the address doesn't give away editing rights.

**Scrambling.** AES-256-GCM, with keys derived from the reading secret using HKDF. Each entry is tied to its list, author and position, so entries can't be swapped around. Text is padded to 256-byte steps to blur its length.

**Signing.** Every entry is a signed, Nostr-style event. The list's id is a fingerprint of the owner's public key, so browsers can check for themselves that a gift really came from the owner. Each guest gets a separate key per list, so their choices can't be linked across lists.

**The last-gift race.** The list's Durable Object puts saves in order, so the first one wins. The later person is asked whether they're still getting it, because they may already have bought it.

**Backups.** Each device keeps a scrambled copy of the lists it opens. If the server loses entries, the next visitor's device puts them back. A deletion signed by the owner overrides every backup.

**Names from links.** When someone pastes a shop link, the page fills in the gift's name using the words in the link itself. Looking the page up would find more names, but the server would then learn what people want, and many shops block such lookups. Links with no words in them, such as short links from shopping apps, still need a typed name.

**Shops.** What's special about each shop sits in its own small file in `public/shops/`, listed in `index.js`. `linkReader(shops)` is handed that list, so adding a shop means one new file and one line, and tests can hand it made-up shops. Shops not on the list still get a name from general rules.
- **Amazon:** name and picture.
- **Best Buy:** name, and a picture when the link includes the product number. Some newer links leave it out, and the form then says why there's no picture.
- **Darn Tough, and other Shopify shops:** name and picture, by asking the shop. Shopify lets any web page do this, so the list maker's browser asks once, when the gift is added. Each Shopify shop needs adding by name, because the page is only allowed to contact shops on its list.
- **Target:** name only. Its pictures have random names that aren't in the link, and it doesn't let other sites read its product pages, so finding one would need our server to look it up.

**Pictures.** We store none. A gift from a shop we know pictures for shows the shop's own picture, which each visitor's browser loads from that shop. For Amazon and Best Buy, the address is worked out from the product code in the link, which neither shop documents, so it could stop working. For Shopify shops, the address the shop gave is saved, scrambled, with the gift. Other gifts get a drawing.
- An earlier version stored scrambled pictures, including people's own uploads. It was dropped to store as little as possible, so uploads went too: they'd have to be kept somewhere until friends open the list.
- The cost: the shop sees each visitor's network address and which product pictures they load. It isn't sent the list's link or any names. Amazon is told the request came from this site, but gets no cookies. Best Buy isn't told which site it came from, but its picture store doesn't support cookie-free requests, so a browser could send cookies if that store ever set any. It set none when checked.
- The page's security rules let it load pictures from those shops' picture addresses, `m.media-amazon.com`, `pisces.bbystatic.com` and `cdn.shopify.com`, and ask `darntough.com` about products. Nothing else outside is allowed.
- Browsers are told never to store the main page. Chromium was found to keep a stored page's old security rules even after a reload (it ignores new ones on a "304 Not Modified" reply), which blocked pictures for anyone who had visited before.

**The foot of every page** explains all this in plain words, including what can still be seen. If what we store or who can see it changes, update it too (`foot` in `public/app.js`).

## What changed along the way
1. **Blockchain: dropped.** Writes need fees and a wallet, and everything is public for good.
2. **Public Nostr relays: worked, then dropped.** One refused 5 of 6 connections, and it meant relying on other people's servers. The signed-event format stayed, so copies on several servers remain possible.
3. **Browser peer-to-peer (GunDB): tested, then dropped.** With the server wiped, strangers who connected after a list was saved recovered it 0 times out of 5. People who had opened the list recovered it 5 out of 5. That second result is where the backup idea came from.

## Security: what holds
Covered by `test/server.mjs`:
- Without the link you can't read or add anything.
- Friends can't edit, rename or delete a list, or undo each other's choices.
- The server's files contain no readable titles, gifts, names or links.
- A server that alters, swaps or invents gifts, or fakes a deletion, is caught by the browser.
- Pages opened over plain `http` move to `https`, and browsers are told to use only `https` from then on.

## Security: what doesn't
- **The server sends the page itself.** A dishonest operator could send a changed page that leaks the secrets. This is the biggest limit of any encrypted web app. Publishing the code helps, but doesn't remove it.
- **The operator still sees some things:** visitors' network addresses (through Cloudflare), when entries are saved, how many there are, their rough size, and that several entries came from the same person on one list.
- **The operator can withhold, delay or reorder entries.** Browsers can't detect that.
- **The link is the only lock.** Anyone it's forwarded to can read the list and pick gifts under any name. It can't be cancelled without making a new list. Messaging and email services that carry it can see it.
- **Hiding who's getting what is a courtesy, not a lock.** An owner who opens the friends link in another browser sees everything.
- **Losing the own link and the browser's data loses editing for good.** There is no reset.
- **Keys sit unprotected in the browser's storage,** so a shared computer is a risk.
- **Nobody independent has reviewed this.** The building blocks are standard, but the way they're combined is ours.

## Accessibility
Target: WCAG 2.2 level AA in all five looks. Checked with axe on 22 screens at 320, 740 and 1280 pixels wide, plus contrast of controls and focus rings, text spacing, target size, sideways scrolling and keyboard use. Things axe missed and other checks caught: weak control contrast on the anniversary header, lost focus after picking a gift, a stale page title, and faint hint text on dark. Endless candle flicker was also removed. **Not yet done:** testing with a real screen reader or with disabled users, which a claim of conformance should rest on.

## After launch
1. **AI skill.** Lets an assistant such as Claude make a list and add, change or remove gifts.
   - A small script on the user's own computer does the scrambling, reusing `public/store.js` and `public/secret.js`. The skill teaches the assistant to run it.
   - An MCP server can come later, if it should work in other AI apps. It would reuse the same script.
   - Privacy: Cloudflare still sees nothing readable, but the AI service does see whatever the assistant reads. The own link gives full control, so the script should keep it in a local file and never print it.
   - Surprises: the script must leave out who's getting what unless the user asks for it.
2. **Blog post,** based on these notes.
