# Gift list

A gift list you can share with one link. No accounts, no ads, no affiliate links, and whoever runs the server can't read the lists.

- **Use it:** https://gift-list.noraa-consulting.workers.dev
- **How and why it's built:** the site's [page for nerds](https://gift-list.noraa-consulting.workers.dev/#nerds), or [DESIGN.md](DESIGN.md) for the full notes, including what it can't promise.

Lists are encrypted in the browser and kept in one signed, append-only log. Visitors' browsers hold pieces of that log and can hand them back if the host loses them. If the host is gone altogether, a [second copy of the page](https://noraa-consulting.github.io/gift-list/) and relays run by other people let visitors pass lists to each other. You can [run a relay](relay/README.md) too.

## Run it
```
npm install
npm start
```
Then open http://localhost:8787. `npm run test:all` runs every check. Hosting your own copy also needs your own Cloudflare account id in `wrangler.jsonc` and a `HOST_KEY` secret: see [DESIGN.md](DESIGN.md).

## Found a hole?
Nobody independent has reviewed this yet, so please look. Open an issue, or for anything that puts people's lists at risk, use "Report a vulnerability" under the Security tab.

## License
Copyright (C) 2026 Noraa Consulting. Licensed under the [GNU Affero General Public License](LICENSE), version 3 or later. If you change it and run it as a site, you have to offer your users your version's code.

Code from other projects keeps its own license: see [THIRD-PARTY-LICENSES.txt](THIRD-PARTY-LICENSES.txt).
