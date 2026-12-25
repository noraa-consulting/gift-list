// Fills in the numbers on the page for nerds (nerds.html). The page reads fine without them.
import { hosting, memoryShelf, openShelf } from './pieces.js'
import { HOST, server } from './where.js'

const n = x => new Intl.NumberFormat('en').format(x)
const size = bytes => bytes < 1e6 ? `${n(Math.round(bytes / 1000))} KB` : `${n(Math.round(bytes / 1e5) / 10)} MB`
const about = (x, step) => x ? `${n(x)} or more` : `Fewer than ${step}`
// Everything is put in as plain text, so nothing here can become part of the page's code.
const el = (tag, ...inside) => { const e = document.createElement(tag); e.append(...inside); return e }
const show = (id, all) => document.getElementById(id).replaceChildren(...all.map(([name, value]) => el('div', el('dt', name), el('dd', ...[value].flat()))))

const siteNumbers = x => [
  ['Open lists', about(x.lists, 10)], ['Closed lists', about(x.closed, 10)], ['Changes recorded', about(x.changes, 100)],
  ['Sealed segments', n(x.segments)], ['Size of the sealed log', size(x.bytes)], ['Copies of segments given to visitors', n(x.copies)],
  ['Times the log was lost and restarted', n(Math.max(0, x.epochs - 1))], ['Worked out on', x.day],
]
const deviceNumbers = x => [
  ['Segments kept for everyone', n(x.pieces)], ['Space they take', size(x.bytes)], ['Lists with entries in them', n(x.lists)], ['Seals seen', n(x.seals)], ['Receipts held for your changes', n(x.receipts)],
  ['Our signing key', el('code', x.host ?? 'Not seen yet')], ['Newest seal seen', x.newest ? [`Segment ${x.newest.name}`, el('br'), el('code', x.newest.id)] : 'None yet'],
]

// How many receipts this device holds, over all its lists. app.js keeps them.
const receipts = () => { let n = 0; try { for (const k of Object.keys(localStorage)) if (k.startsWith('gift:receipts:')) n += JSON.parse(localStorage.getItem(k)).length } catch { /* nothing kept */ } return n }
async function fill(id, work) {
  show(id, [['Loading…', '']])
  try { show(id, await work()) } catch (err) { console.warn(err); show(id, [['We can’t get these right now', '']]) }
}
fill('numbers', async () => { const res = await fetch(`${server}/api/numbers`, { signal: AbortSignal.timeout(10_000) }); if (!res.ok) throw new Error(`numbers ${res.status}`); return siteNumbers(await res.json()) })
fill('here', async () => deviceNumbers({ ...await hosting({ server, expect: HOST, shelf: await openShelf() ?? memoryShelf() }).facts(), receipts: receipts() }))
