// Tells a list maker that gifts are covered, without giving away which ones or who's getting them. It's all worked out on their own device.
const FEW = 3 // below this, a number could be matched to a person, so the words stay vague
const HOUR = 9 // notes come out at 9 in the morning

const two = n => String(n).padStart(2, '0')
const dayOf = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
// A day as YYYY-MM-DD, or nothing if there's no such day.
export const realDay = v => { const m = typeof v === 'string' && v.match(/^(\d{4})-(\d\d)-(\d\d)$/); return m && dayOf(new Date(m[1], m[2] - 1, m[3])) === v ? v : '' }
export const dayAfter = day => { const [y, m, d] = day.split('-'); return new Date(y, m - 1, Number(d) + 1) }

// Whether the maker sees what's been bought: because they asked to, or because the event is over.
export const isOver = (day, now = new Date()) => !!day && dayOf(now) > day
export const sees = (details, now) => !!details?.show || isOver(details?.day, now)

// The newest note counts what was bought before this moment: midnight at the start of the day it came out (the Monday, for a weekly one).
// It comes out hours later, so a note never follows straight after someone's visit.
export function noteTime(often, now = new Date()) {
  const out = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getHours() < HOUR ? 1 : 0))
  if (often === 'week') out.setDate(out.getDate() - (out.getDay() + 6) % 7)
  return out.getTime() / 1000
}

// What the note says. Gifts that are only on hold don't count, because nobody has bought them yet.
export function noteOf(items, before) {
  const all = items.filter(i => !i.removed), covered = all.filter(i => i.claims.filter(c => c.at < before).reduce((n, c) => n + c.quantity, 0) >= i.quantity).length
  if (!covered) return ''
  const said = Math.min(covered, all.length - 1) // that every gift is covered would say which ones are
  return said < FEW ? 'Some of your list is covered.' : `${said} gifts on your list are covered.`
}
