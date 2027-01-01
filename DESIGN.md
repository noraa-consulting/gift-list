# Gift list: how it works and why

Notes for running it, and raw material for a blog post.

## Run it
- `npm install`, then `npm start` and open http://localhost:8787
- Tests: `npm test` (rules and scrambling) and `npm run test:server` (attacks two real local servers)
- Accessibility check: `npm run test:a11y` opens all 76 screens at three widths and checks them with axe. `npm run test:browser` wipes a real host and gets a list back, then cuts the connection and checks that changes arrive later. `npm run test:nohost` switches the site off for good and carries on without it (`--public` after `node test/nohost.mjs` does it through real public relays, with made-up lists). `npm run test:lookalike` attacks from a hostile copy of the site. `npm run test:scenarios` does what people do with the site, start to finish, and lists what doesn't work yet ([test/scenarios.md](test/scenarios.md)). `npm run test:agent` plays an AI assistant helping a list maker and a friend. `npm run test:speed` runs PageSpeed's own checks. `npm run test:all` runs every check.
- The second address: `npm run copy` makes it, and the pipeline publishes it to GitHub Pages
- Put it online: `npx wrangler login`, then `npm run deploy`
- Pipeline: changes reach `main` only through a pull request that passes every check. `main` is checked again, then waits for approval before it's published. See `.github/workflows/check-and-publish.yml`
- GitHub also watches for unsafe packages (Dependabot), risky code (CodeQL) and secrets committed by mistake

## The idea
A gift list anyone can make and share with one link. No sign-up, no ads, no commission, and whoever runs the server can't read the lists. The people using it should never need to know how any of that works.

## How it works
| Piece | What it does |
|---|---|
| Cloudflare Worker | Serves the page and passes requests on |
| The record (one Durable Object) | The full copy: every change to every list, in one order, in signed segments |
| The room (one Durable Object) | Passes notes between visitors who have the site open. Stores nothing |
| The browser | Creates the keys, scrambles, unscrambles, signs and checks everything, and holds a share of the record |

**Two links.** The part of a link after `#` is never sent to a server, so that is where the secrets live.
- *Link for friends and family* (`#list-…`): the list owner's public key plus a random-looking 16-byte reading secret.
- *Your own link* (`#edit-…`): the owner's private key. The reading secret is derived from it, so this one link is enough to recover everything.

After the own link is opened, the page swaps the address bar to the friends link, so copying the address doesn't give away editing rights.

**Scrambling.** AES-256-GCM, with keys derived from the reading secret using HKDF. Each entry is tied to its list, author and position, so entries can't be swapped around. Text is padded to 256-byte steps to blur its length.

**Signing.** Every entry is a signed, Nostr-style event. The list's id is a fingerprint of the owner's public key, so browsers can check for themselves that a gift really came from the owner. Each guest gets a separate key per list, so their choices can't be linked across lists.

**The shared record.** All lists live in one append-only record (`public/record.js`, `src/worker.js`).
- Changes are closed off in segments of up to 100, or after 10 minutes. The host signs a seal over each one: its number, a fingerprint tree of its entries, and the seal before it.
- A list is replayed from the record. The host sends proof of where each entry sits, and the browser checks the proof and the order.
- Closing a list is a signed entry. The host then drops the list's contents and keeps only each entry's fingerprint, so the seals can still be checked. If pieces with such holes come back after a wipe and the list wasn't really closed, the host keeps asking until someone brings the whole piece.
- **Receipts.** The host signs a receipt for every save, with the entry's place in line. Each seal says how many entries came before it, so the browser that saved can tell if its entry was left out or moved. A host that claims it lost everything gets the benefit of the doubt.
- **Covers** (`public/cover.js`). When a segment is sealed, each entry is wrapped again and padded to 1.5 KB steps, so strangers holding it can't see its type, exact time or real size. The host's key opens it, and so does one made from the list's access code. Entries sealed before this was added stay as they were.
- There are no coins, fees or miners. The host alone decides the order, so this is a signed log like those behind web certificates, not a blockchain.

**Visitors as hosts** (`public/pieces.js`). Each device keeps up to 5 MB of whole segments, mostly of other people's lists, and takes on up to 1 MB more per visit, least-copied and newest first. Not on mobile data where the browser says so, and there's a switch in the foot of the page.
- On every visit the device says what it holds, and the host asks for anything it's missing. Its own signature is what makes a stranger's copy safe to accept.
- A host that lost its storage starts a new chapter instead of guessing what the old one said. Old segments slot in ahead of it as they come back.
- If the host can't answer, the page asks the other visitors who are there, through the room. They never connect directly, because that would show strangers each other's internet addresses.
- Visitors swap seals. Two different seals for one place prove the host rewrote history, and the page shows a warning.

**Without our site** (`public/away.js`, `public/meet.js`, `public/where.js`).
- The page is also on GitHub Pages, at a second address. Links work there: only the part before the `#` differs. GitHub can't send our security headers, so they're written into the page, and the page refuses to run inside another one.
- At both addresses, browsers that support Trusted Types refuse any HTML that doesn't go through `put()` in `public/app.js`, which only takes escaped text. A slip elsewhere in the code can't put a script on a page that holds people's keys.
- When our server can't be reached, someone opening a list their device doesn't have asks on six public Nostr relays straight away. Any one is enough. Someone who has a copy sees that, and their device asks after 15 seconds, so a short hiccup contacts nobody. After 15 seconds, open pages start answering such questions, and say so. While our server works, nothing connects to a relay.
- Relays carry short-lived encrypted notes. They see internet addresses and a one-way code for the list.
- An answer has two parts. Sealed pieces are locked with a key made from the list's id. A backup from someone who has opened the list is locked with a key from the link itself, because strangers know list ids and would otherwise see entries' types and times. Anything that isn't genuine is thrown out before answers are put together, so a damaged copy can't take a real entry's place.
- One answer holds about 2.4 MB. If a very large list's pieces don't all fit, each device picks some at random, so several devices cover more.
- Only our own seals count when working out the order, so nobody can seal entries themselves to change who was first. The page carries our public signing key (`HOST` in `public/where.js`) so this holds even on a device that has never reached our server. Hosting your own copy means changing it: your host's key is on your page for nerds.
- People who have opened a list answer at once. Strangers wait up to 2 seconds and stay quiet if someone else already helped.
- With no host to set the order, changes go by their own time, then by id. That's fair only if clocks are honest. Relays that sign when they saw a choice could fix that, once at least three independent ones exist. `experiments/no-host/witness.js` has the rule and its tests.
- When our server returns, the next visitor hands over everyone's changes, in the order people were shown.
- A list can also be saved as a file and opened anywhere. The file holds the friends link, so it's as private as the link.
- `relay/` has a small relay anyone can host on Cloudflare. It stores nothing.

**The signing key.** `HOST_KEY` is a Cloudflare secret, kept apart from the storage so it survives a wipe. If it's lost or changed, visitors' pieces can no longer be put back, and browsers warn people. Keep a copy.

**Older lists** had one Durable Object each. They're copied into the record, in order, when first opened. The owner's device then adds a signed fingerprint of the access code, so a rebuilt host knows who to let in.

**The last-gift race.** The record puts saves in order, so the first one wins. The later person is asked whether they're still getting it, because they may already have bought it.

**Backups.** Each device also keeps a scrambled copy of the lists it opens. This covers changes too new to be sealed. If the server loses entries, the next visitor's device puts them back. A deletion signed by the owner overrides every backup.

**Without internet** (`public/sw.js`, and `waiting` in `public/store.js`).
- A service worker keeps the site's own files. It always tries the network first and gives up after 5 seconds, so people who are online get the newest page and its newest security rules. It never touches `/api` or other sites.
- Every change is scrambled, signed and kept on the device before it's sent. If it can't be sent, it goes the next time the site is open and connected. Browsers don't reliably send things while a site is closed, so the page doesn't promise that.
- An offline choice counts from when it reaches the record, not when it was made. The page says so until it's sent, and says who got there first if someone did.
- If the owner changed the same thing on two devices, the later change wins, and the device whose change lost says so. This goes by the devices' clocks. A gift is saved whole, so a device that's online first gets what the others changed, and only replaces what was changed on it. Offline it can't, so there the later save of a gift wins for the whole gift.
- Making a new list works offline too. Closing one never waits, because it can't be undone.
- Unsent changes are only on that device. If its browser data is cleared first, they're gone.

**Names from links.** When someone pastes a shop link, the page fills in the gift's name using the words in the link itself. Looking the page up would find more names, but the server would then learn what people want, and many shops block such lookups. Links with no words in them, such as short links from shopping apps, still need a typed name.

**Shops.** What's special about each shop sits in its own small file in `src/shops/`, listed in `index.js`, with its examples in `test/shops/`. `linkReader(shops)` is handed that list, so adding a shop means one new file, its examples and one line, and tests can hand it made-up shops. `npm run shops` puts them all into `public/shops.js`, the one file the page loads, and lets the page contact exactly the places those shops need. Shops not on the list still get a name from general rules. [docs/shops.md](docs/shops.md) ranks the top 100 marketplaces and says what each one gives us.
- **Name:** from the words in the link. Some shops' links are only a number, and those need a typed name.
- **Picture:** only where its address can be worked out from the link, or where the shop lets a web page ask. Target, for example, gives its pictures random names, so finding one would need our server to look it up.
- **Price:** only from shops that let a web page ask, such as Shopify's. The list maker's browser asks when the gift is added, when its link (or a choice's link) is changed, and when a gift that only has a drawing is opened to be changed. So it's the price on that day. What someone typed is never replaced. If versions of a product cost different amounts and the link doesn't say which, the price is left for the person to type.
- **Why so many shops give only a name.** A browser may read another site's page only if that site allows it, and most big shops don't. Our server could ask some of them, but then it would learn what people want, and many shops block servers. We chose privacy over completeness. If people turn out to care more about pictures and prices, this is the choice to revisit, and `how-it-works.html` has to change with it.

**Holds.** Someone who means to buy a gift but hasn't yet can hold it for 3 days. Others see who and until when, and can't take it meanwhile. After that it's free again, without anyone doing anything: each page works that out from its own clock. A hold is saved as a claim for 0 of a gift, with `hold` (how many) and `until` beside it. Older pages read 0 as "not getting it", so they show the gift as still available. That's true, and it can never look taken after a hold has ended. The cost is that someone on an older page can pick a gift that's on hold. Then the pick wins, and the holder is told. The same goes for a pick made before a hold has arrived.

**Surprises** (`public/covered.js`). The maker picks "Keep it a surprise" or "Show me what's bought", and can give the day of the event. From the day after, by their own device's clock, they see everything either way.
- **Stored** as `show` and `day`, inside the scrambled title. Both are optional. Older pages ignore them and keep things a surprise, which is where every list without them starts too. If the maker saves the list's name on an older page, they're lost, and it goes back to being a surprise. The day is separate from the date people read, because that's free text and guessing wrong would spoil things.
- **Notes.** The maker can ask for a daily or weekly note of how many gifts are covered. It's off until they do. It comes out at 9 in the morning (Mondays, for a weekly one) and counts up to the midnight before, so there are always at least 9 hours between a pick and the note. It's worked out once and then kept on the device: one that changed during the day would show when someone visited. Under 3, it only says "some". It never says that every gift is covered, and a list with one gift gets no note. Holds don't count.
- **Notifications** say the same as the note, on devices where they're switched on. The page makes them itself, so they only come while the site is open, if only in a background tab. Sending them to a closed browser needs our server to keep an address for each maker's device and wake it up, which would tell us which device belongs to which list, and bring in Google, Apple or Mozilla. They come at every set time, even with the same words, so that one arriving says nothing. To make one, the page opens that list as usual, so we can see that a list was opened.
- **The warning.** When the maker takes a gift off, or says they're buying it themselves, they're told if someone may have it covered (picked or on hold). It comes only after they've said yes to taking it off. In the first box, opening it and choosing Cancel would be a free way to look. Now looking costs them the gift if nobody has picked it.
- **What's left.** Someone set on finding out still can: the warning confirms that one gift, adding or removing gifts between notes can narrow things down, and the friends link shows everything. A note goes by the time on the picker's device, so if that clock is hours slow, a pick can count too early.

**QR codes.** The list maker can show either link as a QR code in the list's own look, print it as a full page, or save it as a picture, either in that look or in plain black and white. The code takes the first of the theme's colours that's dark enough on white, and is black if none is. A link is all it takes to open a list, so the code is drawn in the browser (`public/qr.js`) and never sent to a service that makes them. The printed page also has the address in words. For the maker's own link it has the second address too, because paper may outlive the first one.

**Scanning.** Next to pasting a link, someone can scan its QR code with a phone's camera or a webcam. The reader (`public/scan.js`, with the `qr` package bundled in `public/vendor/scan.js`) is only loaded then, and the browser asks before the camera starts. Pictures are looked at on the device, never kept or sent, and the camera goes off as soon as the box closes. Only the part of a code after the # is used, and only if it opens a gift list, so a code can't lead anyone to another site. `_headers` lets this site ask for the camera, and nobody else. The second address can't set headers, and browsers allow it there by default.

**Shopping.** `/#shopping` shows every gift this person is holding, from all the lists shared with them on this device, grouped by list. It's put together in their browser, and the site isn't sent the result. The cost: opening it asks for all those lists at once, so the host and Cloudflare could tell that one visitor has them all. They still can't read any of them. Nothing is asked for until someone opens this page. It shows only holds made on this device.

**What's wanted most.** Each gift can be marked as really wanted or nice to have. The list is ordered by that, then newest first. Changing it doesn't ask anyone who picked the gift to check it again, because what to buy hasn't changed.

**One of several things.** A gift can hold up to six choices, and someone gets just one. They're all one entry in the record, and a claim is for the gift, noting which choice, so the rule for who was first is the same as for any gift and there's no moment when two people can hold two choices. The first choice is stored as the gift itself, so a page that was kept from before this existed still shows something true, though only that one choice.

**Pictures.** We store none. A gift from a shop we know pictures for shows the shop's own picture, which each visitor's browser loads from that shop. For Amazon and Best Buy, the address is worked out from the product code in the link, which neither shop documents, so it could stop working. For Shopify shops, the address the shop gave is saved, scrambled, with the gift. Other gifts get a drawing.

**Drawn gifts** (`public/wrap.js`, with its papers in `public/papers.js`) are made up from the gift's id, which never changes, so everyone sees the same one and nothing more is stored. The name, price and picks are never looked at, except that the ribbon shows how far a gift has been picked. Shape, paper, colours, ribbon and bow each have their own chance, so changing one leaves the others alone. Colours come only from the theme. Pairs that are hard to tell apart, also for people with colour blindness, are left out, because the ribbon has to be seen. A test notices when existing gifts would change.
- An earlier version stored scrambled pictures, including people's own uploads. It was dropped to store as little as possible, so uploads went too: they'd have to be kept somewhere until friends open the list.
- The cost: the shop sees each visitor's network address and which product pictures they load. It isn't sent the list's link or any names. Amazon is told the request came from this site, but gets no cookies. Best Buy isn't told which site it came from, but its picture store doesn't support cookie-free requests, so a browser could send cookies if that store ever set any. It set none when checked.
- The page's security rules let it load pictures from those shops' picture addresses and ask the ones that allow it about products. `npm run shops` writes both lists into the pages that show lists, because they're too long for a header on Cloudflare (2,000 characters). The header only sets the outer limits. A browser obeys both, so nothing else outside is allowed, apart from the relays.
- Browsers are told never to store the main page themselves (`sw.js` keeps a copy for offline use only). Chromium was found to keep a stored page's old security rules even after a reload (it ignores new ones on a "304 Not Modified" reply), which blocked pictures for anyone who had visited before.

**How it works** (`/how-it-works`, in `public/how-it-works.html`) explains all this in plain words, including what can still be seen. If what we store or who can see it changes, update it too.

**Below the list** there's one short part for each thing to do, always open, with its button: keep a copy as a file, and close the list, which looks different because it can't be undone. The name, date and look are changed at the top, by the name. **The foot of every page** (`foot` in `public/app.js`) then says only that we can't read lists and that visitors help keep them, with the switch for that. Everything else is a link away, so it's said in one place.

**The page for nerds** (`/nerds`, in `public/nerds.html`) explains the design and its limits, and is the only page where technical words are fine. Its site numbers are totals the record already holds, worked out once a day. Lists and changes are rounded down. It leaves out visitors, which aren't counted, and picked gifts, which could spoil a surprise while the site is small. If the design changes, update it too.

## What changed along the way
1. **Public blockchain: dropped.** Writes need fees and a wallet, and everything is public for good. The useful part, one signed history that can be replayed, came back in step 5.
2. **Public Nostr relays: worked, then dropped.** One refused 5 of 6 connections, and it meant relying on other people's servers. The signed-event format stayed, so copies on several servers remain possible.
3. **Browser peer-to-peer (GunDB): tested, then dropped.** With the server wiped, strangers who connected after a list was saved recovered it 0 times out of 5. People who had opened the list recovered it 5 out of 5. That second result is where the backup idea came from.
4. **One object per list: worked, then replaced.** Dependable, but only people who had opened a list could restore it.
5. **One shared record, held partly by visitors.** What's here now.

## Does the hosting idea work?
`node experiments/shared-record/simulate.mjs` plays out a year of visits, then wipes the host. The visitor behaviour in it is guesswork, not measurement.

Visits in the following week that found their list back, with the policy that was built:
| New people a day | Old design | Shared record | Both |
|---|---|---|---|
| 5 | 80% | 98% | 99% |
| 20 | 83% | 95% | 98% |
| 100 | 81% | 93% | 99% |
| 100, but half as many return | 50% | 79% | 87% |
| 100, but a fifth as many return | 25% | 32% | 46% |

- **Pieces must survive between visits.** Held only while a page is open, almost nothing came back.
- **Whole copies beat cutting segments into 4-of-16 pieces.** Too few people are around at once to gather enough.
- **The newest segments need the most copies,** because they belong to the lists in use.
- **People returning matters most,** more than how much each one holds.

## The shared list format is a promise
Devices hold pieces of the record that can't be converted later. So a change that breaks the format needs the owner's approval twice, before it's made and before it's published. `CLAUDE.md` has the rule. `test/shared-list` holds frozen earlier versions, checked both ways: today's page opens their lists, and their pages open today's. The first is from 2026-12-25. Since then, gifts have gained `others`, `first` and `want`, and claims `choice`. Older pages ignore those: they show the first choice as the gift. Claims have also gained `hold` and `until` (see Holds). If a list's owner changes such a gift on an older page, the extra choices are lost.

## Security: what holds
Covered by `test/server.mjs`:
- Without the link you can't read or add anything.
- Friends can't edit, rename or close a list, or undo each other's choices.
- The server's files contain no readable titles, gifts, names or links.
- A server that alters, swaps or invents gifts, or fakes a closing, is caught by the browser. So is one that changes who was first, once the entries are sealed.
- Damaged or forged segments are refused, and strangers' pieces rebuild a wiped host with its order intact.
- A host that leaves out or moves a change it signed a receipt for is caught.
- A hostile copy of the site (`test/lookalike.mjs`) can't read what a browser keeps for ours, use our server from its page, show our page inside its own, open pieces it collects, or get our server to accept its pieces.
- Pages opened over plain `http` move to `https`, and browsers are told to use only `https` from then on.

## Security: what doesn't
- **The server sends the page itself.** A dishonest operator could send a changed page that leaks the secrets. This is the biggest limit of any encrypted web app. Publishing the code helps, but doesn't remove it.
- **The operator still sees some things:** visitors' network addresses (through Cloudflare), when entries are saved, how many there are, their rough size, and that several entries came from the same person on one list.
- **The operator can refuse or delay entries,** or claim it lost everything. Receipts only bind it once it has signed one.
- **Erasing a closed list has limits.** Pieces already on strangers' devices keep their scrambled copy, and Cloudflare can keep a database's history for up to 30 days.
- **Strangers hold scrambled entries.** They can see list ids, how many entries each has, and roughly when a segment was sealed. Very long entries still show as longer.
- **Without our server, someone has to be there.** A list comes back only if a person holding it has the page open.
- **A hostile copy gets whatever is typed or opened on it.** If someone opens their link there, it has their list. Only checking the address protects against that.
- **The second address is shared.** Any other GitHub Pages site under the same GitHub organisation could read what a browser keeps there, so don't publish one.
- **One record is one target.** Someone could fill it with junk, slowed only by a limit per internet address.
- **The link is the only lock.** Anyone it's forwarded to can read the list and pick gifts under any name. It can't be cancelled without making a new list. Messaging and email services that carry it can see it.
- **Hiding who's getting what is a courtesy, not a lock.** An owner who opens the friends link in another browser sees everything. So does one who gives a day that has passed.
- **Losing the own link and the browser's data loses editing for good.** There is no reset.
- **Keys sit unprotected in the browser's storage,** so a shared computer is a risk.
- **Nobody independent has reviewed this.** The building blocks are standard, but the way they're combined is ours.

## Themes
A theme is a folder in `public/themes/` with a `theme.json` and, if it likes, its own pictures. Adding one needs no code. `scripts/themes.mjs` checks them all and writes `index.json`, the one file the page reads. How to make one: [docs/themes.md](docs/themes.md).

- **What a list stores.** Its occasion (`look`, as always) and its theme's name (`theme`), both inside the scrambled title. Nothing about colours or pictures, so lists made before themes had names still look the same.
- **A theme this device doesn't know** becomes the occasion's standard theme. That happens if the theme was added after someone's last visit and they can't connect now.
- **Without a connection.** The first visit saves every theme and its pictures, not only the one in use.
- **Seasons.** `from` and `until` decide when a theme is offered. `retired` stops offering it. Lists that already have it keep it either way, so never delete a published theme's folder.
- **Safety.** Colours and fonts are checked against a strict pattern. Pictures are only ever shown as pictures, so nothing inside one can run. Hard-to-read colours stop a theme from being published.

## Accessibility
Target: WCAG 2.2 level AA in every theme. Checked with axe on 76 screens, with one theme for each page layout, at 320, 740 and 1280 pixels wide, plus contrast of controls and focus rings, text spacing, target size, sideways scrolling and keyboard use. Things axe missed and other checks caught: weak control contrast on the anniversary header, lost focus after picking a gift, a stale page title, and faint hint text on dark. Endless candle flicker was also removed. **Not yet done:** testing with a real screen reader or with disabled users, which a claim of conformance should rest on.

## AI assistants
An assistant can use the page on someone's behalf, in either role: making a list, or saying what they're getting or holding. The shopping list page has tools of its own, to read what's held across lists and mark it as bought. For the maker, a tool shows or saves the QR code for friends and family, but never the one for their own link.

- **In the browser (WebMCP).** `public/agent.js` offers tools that do what the buttons do, through the same code. Only loaded where the browser has the feature. Chrome is still trying it out, so ordinary Chrome needs a trial token before it's on; `npm run test:agent -- --real` runs the test against the browser's own version instead of our stand-in.
- **The maker isn't told what's been picked,** the tools never hand over the own link, and taking a gift off or closing the list waits for the person's answer on the page. Before closing, the page says what that means.
- **There's no tool for what we'd refuse.** People will ask their assistant what's been picked. A tool that only says no would be one more to choose from, and could be taken for one that works. So reading the list comes with a fixed sentence saying where the person can look themselves. It's the same whether or not anything has been picked, so it gives nothing away.
- **Chrome hides why a tool failed,** so problems come back as an ordinary answer (`not_done`).
- **A skill** at `/.well-known/agent-skills/gift-list/SKILL.md` explains all this to assistants. After changing it, run `npm run listings`, which updates the two lists that point to it.
- **Privacy.** We still see nothing readable, but the company behind the assistant sees whatever it reads.

## Being found
- `how-it-works.html` and `nerds.html` are plain pages that work without JavaScript, because not every search engine runs it. Old `#nerds` links still work.
- **Chat previews.** Each theme has its own address, such as `/christmas-snow`, with its own title and picture, made by `npm run previews`. It's the main page with different words for chat apps, and any list opens at any of them, so older links still work. This tells our server and the chat app which theme a list uses, and so usually the occasion. A list's name can't be shown without telling them that too, because everything that opens a list stays after the #, which browsers never send. The main page has no canonical address or `og:url` on purpose: iPhones have been reported to share that instead of the full link, which would lose the list.
- `sitemap.xml` is written by hand, and only ever has pages meant for everyone.
- After each publish, `scripts/search-engines.mjs` tells Bing and others that a page changed, if it did (IndexNow). The key file it needs is public by design. Google doesn't take part, and finds changes by itself or through Search Console.
- The copy on GitHub asks not to be listed, so people find the main address.
- `npm run test:speed` runs Google's PageSpeed checks before publishing, and stops it if anything but speed is short of perfect, or speed drops under 90. `scripts/pagespeed-live.mjs` checks the live page afterwards and only warns.

## After launch
1. **AI skill without a browser.** Lets an assistant such as Claude make a list and add, change or remove gifts.
   - A small script on the user's own computer does the scrambling, reusing `public/store.js` and `public/secret.js`. The skill teaches the assistant to run it.
   - An MCP server can come later, if it should work in other AI apps. It would reuse the same script.
   - Privacy: Cloudflare still sees nothing readable, but the AI service does see whatever the assistant reads. The own link gives full control, so the script should keep it in a local file and never print it.
   - Surprises: the script must leave out who's getting what unless the user asks for it.
2. **Blog post,** based on these notes.
3. **Seals kept somewhere we don't control.** Not designed yet. It would stop the operator quietly claiming to have lost everything.
