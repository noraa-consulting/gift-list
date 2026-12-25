// Fills in the numbers on the page for nerds (nerds.html). The page reads fine without them.
import { hosting, memoryShelf, openShelf } from './pieces.js'
import { HOST, RELAYS, server } from './where.js'

const n = x => new Intl.NumberFormat('en').format(x)
const size = bytes => bytes < 1e6 ? `${n(Math.round(bytes / 1000))} KB` : `${n(Math.round(bytes / 1e5) / 10)} MB`
const about = (x, step) => x ? `${n(x)} or more` : `Fewer than ${step}`
// Everything is put in as plain text, so nothing here can become part of the page's code.
const el = (tag, ...inside) => { const e = document.createElement(tag); e.append(...inside); return e }
const show = (id, all) => document.getElementById(id).replaceChildren(...all.map(([name, value]) => el('div', el('dt', name), el('dd', ...[value].flat()))))

const siteNumbers = x => [
  ['Open lists', about(x.lists, 10)], ['Closed lists', about(x.closed, 10)], ['Changes recorded', about(x.changes, 100)],
  ['Sealed segments', n(x.segments)], ['Size of the sealed log', size(x.bytes)], ['Copies of segments given to visitors', n(x.copies)], ['Fewest copies given out of any one segment', n(x.fewest)],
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
const pieces = openShelf().then(shelf => hosting({ server, expect: HOST, shelf: shelf ?? memoryShelf() }))
fill('here', async () => { const p = await pieces; return deviceNumbers({ ...await p.facts(), receipts: receipts() }) })

// The two buttons. Each says what it found right below it.
function onPress(id, work) {
  const button = document.getElementById(id), said = document.getElementById(`${id}-said`)
  button.hidden = false
  button.onclick = async () => {
    if (button.ariaDisabled === 'true') return
    button.ariaDisabled = 'true'; said.textContent = 'Checking…'
    try { said.textContent = await work() } catch (err) { console.warn(err); said.textContent = 'That didn’t work. Reload the page and try again.' }
    button.ariaDisabled = null
  }
}
const many = (x, thing) => `${n(x)} ${thing}${x === 1 ? '' : 's'}`
onPress('recheck', async () => {
  const p = await pieces, { all, good, ms } = await p.recheck(p.host)
  if (!all) return 'This device doesn’t hold any segments yet. It gets some when you open a list.'
  return `${all === good ? `All good: ${many(all, 'segment')} checked` : `${n(good)} of ${many(all, 'segment')} passed. The rest don’t match our signature`}, in ${n(Math.max(1, Math.round(ms)))} ms.`
})
// Asks for an event that can't exist. A relay that works says it has nothing.
const answers = url => new Promise(done => {
  const ws = new WebSocket(url), end = ok => { clearTimeout(timer); ws.close(); done(ok) }, timer = setTimeout(end, 6000, false)
  ws.onopen = () => ws.send(JSON.stringify(['REQ', 'hello', { ids: ['0'.repeat(64)], limit: 1 }]))
  ws.onmessage = m => { try { if (JSON.parse(m.data)[0] === 'EOSE') end(true) } catch { /* not an answer */ } }
  ws.onerror = ws.onclose = () => end(false)
})
onPress('relays', async () => {
  const all = await Promise.all(RELAYS.map(async url => [new URL(url).host, await answers(url)])), up = all.filter(([, ok]) => ok).map(([host]) => host)
  return `${n(up.length)} of ${n(all.length)} answered${up.length ? `: ${up.join(', ')}` : ''}.${up.length ? ' One is enough.' : ' Your network may be blocking them.'}`
})
