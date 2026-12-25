// The page for people who want to know how this works. Technical words are fine here, and only here.
const CODE = 'https://github.com/noraa-consulting/gift-list'

export const nerds = html => html`<article class="wrap start nerds">
  <section><h2>What this is, and why</h2>
    <p>A gift list is a small thing. It has a few items, a link, and a way to say “I’ll get that one”. It shouldn’t need an account, an app, or a company that profits from knowing what your family wants.</p>
    <p>So these are the rules we built it to:</p>
    <ul>
      <li><b>No accounts.</b> The link is the key. There’s no email address to leak, because we never ask for one.</li>
      <li><b>We can’t read your list.</b> That’s down to how it’s built, not just a promise in a policy.</li>
      <li><b>Nobody pays us for your clicks.</b> No ads, no affiliate links, no tracking. Shop links go out as they were pasted in.</li>
      <li><b>Store as little as possible.</b> No pictures, no names we can read, no request logs.</li>
      <li><b>Don’t be the only copy.</b> If we lose everything, the people who use the site should be able to put it back.</li>
      <li><b>Anyone can use it.</b> Everything on this page should be invisible to someone who only wants to buy a present.</li>
    </ul>
    <p>It’s also a technical exercise, and we won’t pretend otherwise. A plain database would have held these lists perfectly well. We wanted to find out how much of the trust could be taken out.</p></section>

  <section><h2>What happens when you add a gift</h2>
    <ol>
      <li><b>Encrypt.</b> Your browser encrypts it with AES-256-GCM. The keys come from the part of the link after the #, which browsers don’t send to servers. Text is padded to blur its length.</li>
      <li><b>Sign.</b> It’s signed as a Nostr-style event. The list’s id is a hash of its owner’s public key, so we can’t slip in a gift the owner didn’t add.</li>
      <li><b>Keep.</b> It’s saved on your device first. If you’re offline, it waits there and goes later.</li>
      <li><b>Order.</b> One Cloudflare Durable Object adds it to a single append-only log of every change to every list. That order settles who picked a gift first. You get a signed receipt with your entry’s place in line, and your browser holds us to it.</li>
      <li><b>Seal.</b> Every 100 changes, or after 10 minutes, the log closes a segment. It signs the segment’s Merkle root together with the id of the seal before it.</li>
      <li><b>Spread.</b> Visitors’ browsers each hold up to 5 MB of whole segments. If the log is wiped, returning visitors hand their segments back. Our own signature on each one is what makes a stranger’s copy safe to accept. Each entry is wrapped again for this, padded to 1.5 KB steps, so strangers don’t see its type, exact time or real size.</li>
    </ol>
    <p>To open a list, your browser replays its entries in order, and checks each sealed one against its Merkle proof. If the site can’t reach the log, it asks the other visitors who are online. They talk through a relay and never directly, so strangers don’t see each other’s IP addresses.</p></section>

  <section><h2>If we disappear</h2>
    <p>The same page is on GitHub Pages, and your browser keeps its own copy. When our server can’t be reached for 15 seconds, open pages connect to several public Nostr relays run by other people. Someone with only a link asks there straight away, and whoever holds pieces of that list answers.</p>
    <ul>
      <li><b>What relays see:</b> IP addresses, timing, and a hash standing in for the list’s id. Pieces are encrypted with a key made from that id, backups with a key from the link itself, and both are sent as an ephemeral kind that relays shouldn’t store. Someone who already knows the id could recognise it.</li>
      <li><b>Who was first:</b> with no host, changes go by their own timestamps, then by id. Everyone who has seen the same changes gets the same answer, but a dishonest clock could jump the queue.</li>
      <li><b>When we’re back:</b> the next visitor’s browser hands everything over.</li>
      <li><b>Running a relay:</b> any one that works is enough. Code for a small one, which runs as a Cloudflare Worker, is in the repository.</li>
    </ul></section>

  <section><h2>Is it a blockchain?</h2>
    <p>No. There are no coins, miners or consensus. One host decides the order, so it’s closer to the transparency logs behind web certificates. What it borrows is the useful part: a signed history that can be replayed, and that’s awkward to rewrite once other people hold a copy.</p></section>

  <section><h2>What it can’t promise</h2>
    <ul>
      <li><b>We send you the page.</b> A dishonest host could send a changed one that leaks your keys. Every encrypted web app has this problem, and publishing the code doesn’t fix it.</li>
      <li><b>Some things still show.</b> We could see when entries are saved, their type and rough size, and which came from the same person on one list. Strangers see only which list an entry belongs to, and roughly when. Cloudflare sees IP addresses.</li>
      <li><b>The host could withhold or delay changes.</b> Once it signs a receipt, leaving that change out or moving it gets caught by the browser that saved it. But a host can refuse to sign, or claim it lost everything.</li>
      <li><b>Erasing has limits.</b> When a list is closed we drop its contents and keep only hashes, so the seals still check out. Segments already on other people’s devices keep the ciphertext, and Cloudflare can keep a database’s history for up to 30 days.</li>
      <li><b>Someone has to be there.</b> Without our server, a list comes back only if a person holding it has the page open, or you saved it as a file.</li>
      <li><b>Lookalikes.</b> Anyone may run a copy of this site. It can’t reach what your browser keeps for ours, but if you open your link there, it has your list.</li>
      <li><b>Nobody independent has reviewed it.</b> The building blocks are standard. The way they’re put together is ours.</li>
    </ul></section>

  <section><h2>The numbers</h2>
    <p>These come from the log itself, worked out once a day for the whole site. Nothing extra is collected to make them.</p>
    <dl id="numbers"><div><dt>Loading…</dt><dd></dd></div></dl>
    <p>Lists and changes are rounded down, so a quiet day doesn’t point at anyone. There’s no visitor count, because we don’t count visitors. We also don’t show how many gifts have been picked: while the site is small, that could spoil someone’s surprise.</p></section>

  <section><h2>On this device</h2>
    <p>Your browser worked these out by itself. They aren’t sent to us as statistics.</p>
    <dl id="here"><div><dt>Loading…</dt><dd></dd></div></dl>
    <p>To check that we show everyone the same history, compare the last two with someone else’s. The key should always match. So should the seal, if you’ve both seen the same segment.</p></section>

  <section><h2>The code</h2>
    <p>All of it is on GitHub, along with design notes, the simulation we used to test the hosting idea, the tests that attack it, and results from free code scanners. If you find a hole, please tell us there.</p>
    <p>It’s free software under the AGPL. You can run your own copy and change it. If you run a changed copy as a site, you have to offer your visitors its code too.</p>
    <p class="act"><a class="btn quiet" href="${CODE}" rel="noopener noreferrer">Read the code on GitHub</a><a class="btn quiet" href="#">Make a gift list</a></p></section>
</article>`

const n = x => new Intl.NumberFormat('en').format(x)
const size = bytes => bytes < 1e6 ? `${n(Math.round(bytes / 1000))} KB` : `${n(Math.round(bytes / 1e5) / 10)} MB`
const about = (x, step) => x ? `${n(x)} or more` : `Fewer than ${step}`
const rows = (html, all) => all.map(([name, value]) => html`<div><dt>${name}</dt><dd>${value}</dd></div>`)

export const siteNumbers = (html, x) => rows(html, [
  ['Open lists', about(x.lists, 10)], ['Closed lists', about(x.closed, 10)], ['Changes recorded', about(x.changes, 100)],
  ['Sealed segments', n(x.segments)], ['Size of the sealed log', size(x.bytes)], ['Copies of segments given to visitors', n(x.copies)],
  ['Times the log was lost and restarted', n(Math.max(0, x.epochs - 1))], ['Worked out on', x.day],
])
export const deviceNumbers = (html, x) => rows(html, [
  ['Segments kept for everyone', n(x.pieces)], ['Space they take', size(x.bytes)], ['Lists with entries in them', n(x.lists)], ['Seals seen', n(x.seals)], ['Receipts held for your changes', n(x.receipts)],
  ['Our signing key', html`<code>${x.host ?? 'Not seen yet'}</code>`], ['Newest seal seen', x.newest ? html`Segment ${x.newest.name}<br><code>${x.newest.id}</code>` : 'None yet'],
])
