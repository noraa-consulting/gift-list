// Sorting, filtering by price and picking one at random. It only changes what this person sees, never the list.
// Prices are typed or read from shops, in any currency, so only the number in them is compared.

// "$45", "£1,299.50" and "45,99 €" all work. null if there's no number.
// A space or apostrophe only separates thousands, and never after $ or £, which are written with commas.
const NUMBER = /(?<![\p{L}\d.,])\.\d{1,2}(?!\d)|\d+(?:[.,]\d+)*(?:(?<![$£]\s?\d{1,3})[\s'’]\d{3}(?!\d)(?:[.,]\d+)*)*/gu
const MONEY = String.raw`(?:\p{Sc}|\b(?:USD|EUR|GBP|CAD|AUD|NZD|CHF|SEK|NOK|DKK|PLN|INR|JPY|Rs|kr|zł|Ft|Kč|lei|TL)(?!\p{L}))`
const before = new RegExp(`${MONEY}\\.?\\s*$`, 'u'), after = new RegExp(`^\\s*${MONEY}`, 'u')

export function amountOf(text) {
  const all = [...String(text ?? '').matchAll(NUMBER)]
  // "2 for $10" and "$45 2 pack" have other numbers in them, so the one next to the money sign wins.
  const found = (all.find(m => before.test(m.input.slice(0, m.index)) || after.test(m.input.slice(m.index + m[0].length))) ?? all[0])?.[0].replace(/['’\s]/g, '')
  if (!found) return null
  const cents = found.match(/[.,](\d{1,2})$/)
  const whole = (cents ? found.slice(0, cents.index) : found).replace(/[.,]/g, '')
  return Number(`${whole}.${cents?.[1] ?? 0}`)
}

// Every price a gift can be had for. A gift that is one of several things has one for each.
export const pricesOf = i => (i.choices.length ? i.choices : [i]).map(c => amountOf(c.price)).filter(n => n !== null)
const cheapest = i => { const all = pricesOf(i); return all.length ? Math.min(...all) : null }
const totalOf = i => { const one = cheapest(i); return one === null ? null : one * i.quantity }

const byName = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true })
// Gifts without a number to compare go last, whichever way round.
const byNumber = (of, way) => (a, b) => { const [x, y] = [of(a), of(b)]; return x === null || y === null ? (x === null) - (y === null) : (x - y) * way }

export const SORTS = [
  ['wanted', 'Most wanted first'], // the order the list already comes in
  ['new', 'Newest first', (a, b) => b.added - a.added],
  ['old', 'Oldest first', (a, b) => a.added - b.added],
  ['cheap', 'Price: low to high', byNumber(cheapest, 1)],
  ['dear', 'Price: high to low', byNumber(cheapest, -1)],
  ['total-low', 'Price for all wanted: low to high', byNumber(totalOf, 1)],
  ['total-high', 'Price for all wanted: high to low', byNumber(totalOf, -1)],
  ['az', 'Name: A to Z', (a, b) => byName.compare(a.title, b.title)],
  ['za', 'Name: Z to A', (a, b) => byName.compare(b.title, a.title)],
]

// Is one of its prices between the two? Either end can be left empty (null).
export const within = (i, from, to) => (from === null && to === null) || pricesOf(i).some(n => (from === null || n >= from) && (to === null || n <= to))

export function arrange(items, { sort = 'wanted', from = null, to = null } = {}) {
  const compare = SORTS.find(s => s[0] === sort)?.[2], shown = items.filter(i => within(i, from, to) || [...i.claims, ...i.holds].some(c => c.mine)) // what they picked or hold always shows, with anything it has to tell them
  return compare ? shown.sort(compare) : shown
}

// One that this person could still get, and not the one picked last time if there's another. `random` is for tests.
export function pickOne(items, last = null, random = Math.random) {
  const open = items.filter(i => i.free && !i.removed && ![...i.claims, ...i.holds].some(c => c.mine))
  const others = open.filter(i => i.id !== last), from = others.length ? others : open
  return from[Math.floor(random() * from.length)] ?? null
}
