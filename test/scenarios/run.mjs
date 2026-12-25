// Runs the scenarios in test/scenarios.md, in real browsers, on a throwaway copy with the site's real security rules.
//   node test/scenarios/run.mjs             everything
//   node test/scenarios/run.mjs C1 M2-1     one feature, one scenario, or a whole group (C)
// Set SLOWEST=1 to see which ones take longest.
import { cleanUp } from '../site.mjs'
import { openSite, scenario } from './helpers.mjs'
import about from './about.mjs'
import change from './change.mjs'
import make from './make.mjs'
import privacy from './privacy.mjs'
import together from './together.mjs'
import trouble from './trouble.mjs'
import use from './use.mjs'
import ease from './ease.mjs'

// Promises the page doesn't keep yet. They're checked too. `fails` names exactly the checks that fail, so anything else going wrong
// still fails the run, and so does keeping the promise: then take it off this table. The numbers are in “Possible problems” in scenarios.md.
const notYet = {
  'M2-2': { fails: ['the list is made, because the age no longer matters'], why: 'Problem 2: an age out of range still blocks “Make my list” after it’s hidden, without a word.' },
  'M3-2': { fails: ['the friends link is on the page, to press and hold', 'the own link is on the page, to press and hold', 'the reminder to keep your own link safe is still open after a reload'], why: 'Problem 3: it says to press and hold a link that isn’t on the page, and failing to copy counts as having saved it.' },
  'C4-4': { fails: ['a gift taken off the list doesn’t quietly return'], why: 'Problem 9: “Save changes” puts back a gift that was taken off while its form was open.' },
  'C5-2': { fails: ['the list has the new date and the new note, or the laptop is told something changed first'], why: 'Problem 6: the form saves the old date it had when the page opened.' },
  'F4-2': { fails: ['and no message says they got nothing'], why: 'Problem 11: the message says “Someone else got to this first” though 2 were still theirs.' },
  'F5-1': { fails: ['the friend is told the gift they picked has changed, and asked to check it'], why: 'Problem 1: nobody is told when a gift they picked is changed.' },
  'R1-1': { fails: ['it says too many changes were made at once', 'and never tells someone who’s online to get online'], why: 'Problem 7: it says “We’ll send it when you’re online” instead.' },
  'R4-1': { fails: ['no relay was contacted'], why: 'Problem 8: with a list open, one failed check contacts all six relays at once.' },
  'U-4': { fails: ['the keyboard isn’t lost after “Change” then “Cancel”', 'or after saving the name, date or look', 'and the keyboard is still inside the dialog'], why: 'Problem 5: the keyboard goes back to the top of the page.' },
  'U-6': { fails: ['the friend’s text really gets bigger', 'the maker’s text really gets bigger'], why: 'Problem 12: every text size is fixed, so the browser’s own setting does nothing.' },
  'U-8': { fails: ['a Hebrew name with an English brand in it starts on the right, as Hebrew does'], why: 'Problem 14: names are always laid out as if they were English, so mixed names read in the wrong order.' },
  'W-2': { fails: ['and so is the second, or the page clearly says it wasn’t'], why: 'Problem 4: a second choice made while the first is saving is dropped, and the page says “Saved”.' },
  'W-9': { fails: ['the maker can edit their list, or is told why it can’t be made here'], why: 'Problem 2a: they land on the friends page of a list nobody can ever change.' },
  'W-10': { fails: ['after a reload they can still change their mind, or they were warned first'], why: 'Problem 2b: their own pick looks like somebody else’s, and there was no warning.' },
}

const groups = { make, change, use, trouble, privacy, about, ease, together }, all = Object.assign({}, ...Object.values(groups))
const asked = process.argv.slice(2).map(a => a.toUpperCase()), fits = (id, a) => id === a || id.startsWith(`${a}-`) || (/^[A-Z]$/.test(a) && id.startsWith(a)), wanted = id => !asked.length || asked.some(a => fits(id, a))
const lost = [...asked.filter(a => !Object.keys(all).some(id => fits(id, a))), ...Object.keys(notYet).filter(id => !all[id])]
if (lost.length) { console.error(`There is no scenario called ${lost.join(', ')}`); process.exit(1) }

const LONGEST = 60_000, began = Date.now(), strays = new Set(), took = {}
let checks = 0, passed = 0, later = 0, bad = 0, browser
const report = (id, results, extra = []) => {
  const known = notYet[id], lines = [], fail = (name, why) => { lines.push(`FAIL     ${id} ${name}${why ? `\n         ${why}` : ''}`) }
  for (const r of results) {
    checks++
    if (known?.fails.includes(r.name)) { if (r.ok) fail(r.name, 'This works now. Take it off the notYet table in test/scenarios/run.mjs.'); else lines.push(`not yet  ${id} ${r.name}\n         ${known.why}`) }
    else if (r.ok) lines.push(`ok       ${id} ${r.name}`)
    else fail(r.name, r.why)
  }
  if (!results.length) fail('checked nothing')
  for (const name of known?.fails ?? []) if (!results.some(r => r.name === name)) fail(name, 'This is on the notYet table, but it was never checked.')
  const failed = lines.some(l => l.startsWith('FAIL'))
  if (failed) { bad++; lines.push(...extra) } else if (known) later++; else passed++
  console.log(lines.join('\n'))
}
async function run(id, work) {
  const t = scenario(id, { browser, strays }), start = Date.now(), extra = []
  let timer
  try { await Promise.race([work(t), new Promise((_, no) => { timer = setTimeout(no, LONGEST, new Error(`It took more than ${LONGEST / 1000} seconds`)) })]) }
  catch (err) { const [what, ...more] = err.message.split('\n'), where = err.stack?.match(/\w+\.mjs:\d+/g)?.find(l => !/^(helpers|run)/.test(l)); t.results.push({ name: 'got to the end', ok: false, why: [`${what} (${where ?? 'helpers.mjs'})`, ...more.filter(l => /waiting for|intercepts/.test(l)).slice(0, 3)].join('\n         ') }) }
  clearTimeout(timer)
  const problems = t.people.flatMap(c => c.problems)
  if (problems.length) t.results.push({ name: 'no errors on any page', ok: false, why: problems.join('\n         ') })
  if (t.results.some(r => !r.ok)) for (const p of t.people.flatMap(c => c.pages())) extra.push(`         page: ${p.url().slice(0, 45)} | ${(await Promise.race([p.evaluate(() => `${document.body?.innerText.slice(0, 300)} | messages: ${window.heard?.join(' / ')}`), new Promise(r => setTimeout(r, 2000, 'no answer'))]).catch(() => 'closed')).replace(/\s+/g, ' ')}`)
  await Promise.all(t.people.map(c => c.close().catch(() => {})))
  took[id] = Date.now() - start
  report(id, t.results, extra)
}

try {
  browser = await openSite()
  const ready = Date.now()
  await Promise.all(Object.values(groups).map(async g => { for (const [id, work] of Object.entries(g)) if (wanted(id) && id !== 'P1-2') await run(id, work) }))
  await run('P1-2', all['P1-2']) // always, and last: it also reports what every other scenario tried to contact
  const seconds = ms => Math.round(ms / 100) / 10
  if (process.env.SLOWEST) console.log(Object.entries(took).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([id, ms]) => `${id} ${seconds(ms)}s`).join(', '))
  console.log(`${bad ? 'FAIL' : 'PASS'}: ${Object.keys(took).length} scenarios, ${checks} checks. ${passed} passed${later ? `, ${later} not yet` : ''}${bad ? `, ${bad} failed` : ''}. ${seconds(Date.now() - began)} seconds, ${seconds(ready - began)} of them starting up.`)
} catch (err) { bad++; console.error('FAIL', err) } finally { await cleanUp() }
process.exit(bad ? 1 : 0)
