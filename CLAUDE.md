# Rules for changing this project
These hold for everyone, people and AI assistants alike. How it all works is in `DESIGN.md`.

## The shared list format
Every list lives in one shared record, and other people's devices hold pieces of it. Those pieces can't be converted later, and links people have already sent can't be changed. So the format is a promise.

**A change that breaks it needs the project owner's approval twice: once before it's made, and again before it's published.** An approval to merge, or to publish something else, doesn't count as either.

1. Before writing the change, stop and say plainly: that it breaks the shared list format, what would stop working and for whom, and whether there's a way that doesn't. Wait for a clear yes.
2. Before publishing it, say so again and wait for a second yes. Publishing refuses until the owner sets the repository variable `SHARED_LIST_APPROVED` themselves. An assistant never sets it, and never edits the approved value in the workflow, unless told to for that exact change.

It breaks the format if any of these stops being true:
- Every link already sent still opens its list.
- Everything already in the record opens and shows the same gifts, picks and order.
- Segments, seals, receipts and covers that devices hold still prove themselves.
- A page from an earlier published version can still read a list made today, and add to it.

That covers the kinds, tags, limits and ids in `public/rules.js`, the hashing and signing in `public/record.js`, covers in `public/cover.js`, links and keys in `public/secret.js`, the meaning of any stored field in `public/store.js`, and how `src/worker.js` keeps and orders entries. If you're not sure, treat it as breaking and ask.

Adding an optional field is fine if older pages can ignore it and still show something true. Say so in the pull request.

`npm test` checks this against frozen earlier versions in `test/shared-list`. Never edit or delete anything there, or loosen `test/shared-list.test.mjs`, to make a test pass: that is the breaking change. Adding a new frozen version also needs the second approval, because it changes what's promised.

## Shop files
A shop's file in `src/shops/` can find a gift's name, picture and price. **If one of those is left out, a comment in the file has to say which one, and why the shop doesn't support it.** Otherwise it looks unfinished, and the next person tries again.

- Write it as `// No picture or price: ` and then the reason. Name only what's missing: `// No name: `, `// No price: ` or `// No name, picture or price: `.
- Give the real reason, such as "the link has only a number" or "Etsy only answers apps that have a key". If all we know is that we found no way, say that.
- Test in an ordinary browser before deciding a shop doesn't support something. Shops often turn away scripts, `curl` and the test browser, but not people, so being turned away there proves nothing. It counts when Chrome's console says the shop's CORS rules block the page, or when an ordinary browser gets a check for robots instead of the product.
- If a shop starts to support it, take the comment out when you add the lookup.

`npm test` compares the comments with each shop's examples in `test/shops/`. It fails if something is missing with no comment, and if a comment says something is missing that isn't.
