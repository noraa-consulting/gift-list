// Visitors come and go for a year. Then the host's copy is wiped. How much of the record do visitors bring back?
// Every number in `people` is a guess, not a measurement. Change them and run again: node simulate.mjs
const people = {
  perList: 8,              // people who open each list, one of whom made it
  changesPerList: 30, bytesPerChange: 800,
  maker: { comesBack: .85, gapDays: 4, minutes: 10 },
  friend: { comesBack: .5, gapDays: 5, minutes: 4 },
  listDays: 14,            // a list's people first open it, and its changes happen, over this many days
  strictBrowsers: .4,      // share of browsers that erase a site's data after 7 days without a visit, as Safari does
  erasedPerDay: .01,       // everyone else: cleared by hand, new phone, private window
}
const segmentMB = .08, year = 365, watch = 30
function random(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

// need/of: each segment is cut into `of` pieces, and any `need` of them rebuild it. 1/1 means whole copies.
export function run({ perDay, mb, keep, need = 1, of = 1, returning = 1, newCopies = 5, built = false, days = year, seed = 1 }) {
  const rnd = random(seed), wait = mean => -Math.log(1 - rnd()) * mean
  const changesPerDay = perDay / people.perList * people.changesPerList, perSegment = segmentMB * 1e6 / people.bytesPerChange
  const segmentsAt = day => Math.floor(changesPerDay * day / perSegment)
  const total = segmentsAt(days), pieceMB = segmentMB / need, hold = Math.floor(mb / pieceMB)
  const start = Math.max(0, days - 120) // people from longer ago have nearly all gone
  const visits = [], lists = Math.max(1, Math.round(perDay / people.perList * people.listDays))
  let id = 0
  for (let t = start + wait(1 / perDay); t < days + watch; t += wait(1 / perDay)) {
    const kind = rnd() < 1 / people.perList ? people.maker : people.friend, strict = rnd() < people.strictBrowsers, who = id++, list = Math.floor(who / (lists * people.perList)) * lists + who % lists
    for (let at = t, last = null; at < days + watch;) {
      visits.push({ at, end: at + wait(kind.minutes) / 1440, who, list, lost: last === null || (strict ? at - last > 7 : rnd() < 1 - (1 - people.erasedPerDay) ** (at - last)) })
      last = at
      if (rnd() >= Math.min(.97, kind.comesBack * returning)) break
      at += Math.max(.01, wait(kind.gapDays))
    }
  }
  visits.sort((a, b) => a.at - b.at)
  // The host first gives each new segment to `newCopies` visitors in a row, because the newest changes belong to
  // the lists in use now. After that it keeps going round the whole record, so copies stay even.
  let round = 0, recent = segmentsAt(start) * of
  const given = new Map(), copies = [], levels = []
  const holding = new Map(), have = Array.from({ length: total }, () => new Set())
  let back = 0; const backAt = Array(total).fill(Infinity); let now = days; const after = {}, marks = [1 / 24, 1, 7, 30]
  const give = who => { for (const piece of holding.get(who) ?? []) { const s = Math.floor(piece / of); if (s < total && have[s].size < need) { have[s].add(piece); if (have[s].size === need) { back++; backAt[s] = now } } } }
  // One list's changes are spread over many segments, and it is whole only when all of them are back.
  const wholeAt = from => { let t = 0; for (let i = 0; i < people.changesPerList; i++) { const at = from + rnd() * people.listDays, s = segmentsAt(at); if (at < days && s < total) t = Math.max(t, backAt[s]) } return t }
  const own = new Map(), asked = [] // the live site today: only devices that opened a list can put that list back
  let mark = 0, first = null
  for (const v of visits) {
    if (v.at >= days) {
      now = v.at
      const opened = v.list < lists * Math.ceil((days - start) / people.listDays)
      if (opened && !v.lost && !own.has(v.list)) own.set(v.list, v.at)
      if (opened && v.at < days + 7) asked.push(v)
      if (first === null) { first = true; for (const w of visits) { if (w.at >= days) break; if (w.end > days) give(w.who) } after.now = back / total }
      while (mark < marks.length && v.at - days > marks[mark]) after[marks[mark++]] = back / total
      if (keep && !v.lost) give(v.who)
      continue
    }
    if (!keep || v.lost) holding.delete(v.who)
    if (built) { // as in public/pieces.js: 1 MB on every visit, fewest copies first, newest first, old ones make way at random
      const n = segmentsAt(v.at), mine = holding.get(v.who) ?? [], mineSet = new Set(mine), take = Math.floor(1 / segmentMB)
      while (copies.length < n) { levels[0] ??= []; levels[0].push(copies.length); copies.push(0) }
      const got = []
      for (let l = 0; l < levels.length && got.length < take; l++) for (let i = (levels[l]?.length ?? 0) - 1; i >= 0 && got.length < take; i--) { const p = levels[l][i]; if (!mineSet.has(p)) { levels[l].splice(i, 1); got.push(p); mineSet.add(p) } }
      for (const p of got) { copies[p]++; (levels[copies[p]] ??= []).push(p) }
      while (mine.length + got.length > hold && mine.length) mine.splice(Math.floor(rnd() * mine.length), 1)
      holding.set(v.who, [...mine, ...got]); continue
    }
    if (holding.has(v.who)) continue
    const n = segmentsAt(v.at) * of, mine = []
    const seen = new Set(), room = Math.min(hold, n)
    // Segments sealed since the last visitor, plus recent ones that still need more copies.
    for (let p = n - 1; p >= 0 && mine.length < room && p >= recent; p--) if ((given.get(p) ?? 0) < newCopies) { given.set(p, (given.get(p) ?? 0) + 1); mine.push(p); seen.add(p) }
    while (recent < n && (given.get(recent) ?? 0) >= newCopies) given.delete(recent++)
    for (let tries = 0; mine.length < room && tries < n; tries++) { const p = round++ % n; if (!seen.has(p)) mine.push(p) }
    holding.set(v.who, mine)
  }
  while (mark < marks.length) after[marks[mark++]] = back / total
  const samples = Array.from({ length: 2000 }, () => wholeAt(rnd() * Math.max(0, days - people.listDays)))
  const whole = Object.fromEntries(marks.map(m => ['whole' + m, samples.filter(t => t <= days + m).length / samples.length]))
  const cache = new Map(), shared = v => { if (!cache.has(v.list)) cache.set(v.list, wholeAt(start + Math.floor(v.list / lists) * people.listDays)); return cache.get(v.list) <= v.at }
  const today = v => own.get(v.list) <= v.at, share = ok => asked.filter(ok).length / asked.length
  return { ...after, ...whole, recordMB: total * segmentMB, today: share(today), shared: share(shared), both: share(v => today(v) || shared(v)) }
}
export function average(options, times = 5) {
  const runs = Array.from({ length: times }, (_, i) => run({ ...options, seed: i + 1 })), out = {}
  for (const k of Object.keys(runs[0])) out[k] = runs.reduce((n, r) => n + r[k], 0) / times
  return out
}
if (process.argv[1] === import.meta.filename) {
  const pct = x => (x >= .99995 ? '100%' : x > .999 ? (x * 100).toFixed(2) + '%' : (x * 100).toFixed(1) + '%').padStart(8)
  const table = (title, rows) => {
    console.log(`\n${title}\n${''.padEnd(24)}           PIECES OF THE RECORD BACK           WHOLE LISTS BACK         FOUND THEIR LIST*\n${''.padEnd(24)}  record  at once    1 day   7 days  30 days |    1 day   7 days  30 days |    today   shared     both`)
    for (const [name, o] of rows) { const r = average(o); console.log(name.padEnd(24), `${Math.round(r.recordMB)} MB`.padStart(7), pct(r.now), pct(r[1]), pct(r[7]), pct(r[30]), '|', pct(r.whole1), pct(r.whole7), pct(r.whole30), '|', pct(r.today), pct(r.shared), pct(r.both)) }
  }
  const sizes = [5, 20, 100, 500], daily = n => `${n} new people a day`
  table('A. Pieces held only while the page is open, 5 MB each', sizes.map(n => [daily(n), { perDay: n, mb: 5, keep: false }]))
  table('B. Pieces kept between visits, 5 MB each', sizes.map(n => [daily(n), { perDay: n, mb: 5, keep: true }]))
  table('C. Kept, 100 new people a day: how much each holds', [1, 2, 5, 10, 20].map(mb => [`${mb} MB each`, { perDay: 100, mb, keep: true }]))
  table('D. Same, but any 4 of 16 pieces rebuild a segment', [1, 2, 5, 10].map(mb => [`${mb} MB each`, { perDay: 100, mb, keep: true, need: 4, of: 16 }]))
  table('E. Kept, 5 MB, 100 a day: fewer people come back', [1, .5, .2, 0].map(r => [`${Math.round(r * 100)}% as many return`, { perDay: 100, mb: 5, keep: true, returning: r }]))
  table('G. Kept, 5 MB, 100 a day: copies of new segments made first', [1, 3, 5, 10].map(c => [`${c} cop${c > 1 ? 'ies' : 'y'}`, { perDay: 100, mb: 5, keep: true, newCopies: c }]))
  table('F. Kept, 5 MB, 20 a day: the record keeps growing', [1, 5, 10].map(y => [`after ${y} year${y > 1 ? 's' : ''}`, { perDay: 20, mb: 5, keep: true, days: y * 365 }]))
  table('H. The policy that was built: 1 MB a visit, up to 5 MB, fewest copies first', [...sizes.slice(0, 3).map(n => [daily(n), { perDay: n, mb: 5, keep: true, built: true }]),
    ['100 a day, half return', { perDay: 100, mb: 5, keep: true, built: true, returning: .5 }], ['100 a day, 20% return', { perDay: 100, mb: 5, keep: true, built: true, returning: .2 }], ['20 a day, after 5 years', { perDay: 20, mb: 5, keep: true, built: true, days: 1825 }]])
  console.log('\n* Of visits in the week after the wipe to lists that already existed, how many found theirs back.\n  today = only devices that opened that list can restore it, as on the live site. shared = the shared record. both = either.')
}
