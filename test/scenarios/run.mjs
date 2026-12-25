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
  // 'C1-1': { fails: ['the exact name of the check'], why: 'Problem 1: what goes wrong instead.' },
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
