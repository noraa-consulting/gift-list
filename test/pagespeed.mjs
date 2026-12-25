// The same checks as PageSpeed Insights (Lighthouse), on this computer, before anything is published. It looks at the start page and a list,
// on a phone and a computer. Everything but speed has to be perfect. Speed varies from run to run, so it only has to be good, and gets a second go.
import lighthouse, { desktopConfig } from 'lighthouse'
import { createList, openList } from '../public/store.js'
import { cleanUp, openBrowser, start } from './site.mjs'
const port = 8920, debug = 9223, site = `http://localhost:${port}`, FAST = 0.9, problems = []
let failed = false
try {
  await start(port, { key: '2'.repeat(64), quick: false })
  const { ownerKey, info, link } = await createList({ title: 'Robin’s Christmas', look: 'christmas', theme: 'christmas-snow', when: '25 December', note: '', years: null }, { server: site })
  const list = await openList({ ...info, ownerKey }, { server: site })
  for (const name of ['A blue kite', 'Mugs', 'Teapot', 'Warm socks']) await list.saveItem({ name, url: '', price: '$20', quantity: 1, exact: false, added: Date.now() / 1000, noPicture: false })
  await openBrowser({ args: [`--remote-debugging-port=${debug}`, '--enable-features=WebMCPTesting'] })
  const look = async (url, desktop) => {
    // Never contact public relays, shops or anyone else from a test.
    const { lhr } = await lighthouse(url, { port: debug, logLevel: 'error', blockedUrlPatterns: ['wss://*'], onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo', 'agentic-browsing'] }, desktop ? desktopConfig : undefined)
    if (lhr.runtimeError) throw new Error(lhr.runtimeError.message)
    return lhr
  }
  for (const [name, url] of [['start page', `${site}/`], ['a list', site + '/' + link], ['how it works', `${site}/how-it-works`], ['for nerds', `${site}/nerds`]]) for (const desktop of [false, true]) {
    let lhr = await look(url, desktop)
    if (lhr.categories.performance.score < FAST) { const again = await look(url, desktop); if (again.categories.performance.score > lhr.categories.performance.score) lhr = again }
    const where = `${name}, ${desktop ? 'computer' : 'phone'}`
    console.log(`${where}: ${Object.values(lhr.categories).map(c => `${c.title} ${Math.round(c.score * 100)}`).join(', ')}`)
    for (const c of Object.values(lhr.categories)) {
      if (c.score >= (c.id === 'performance' ? FAST : 1)) continue
      for (const { id, weight } of c.auditRefs) { const a = lhr.audits[id]; if (weight && a.score !== null && a.score < (c.id === 'performance' ? FAST : 1)) problems.push(`${where}, ${c.title}: ${a.title}${a.displayValue ? ` (${a.displayValue})` : ''} ${JSON.stringify(a.details?.items?.slice(0, 2) ?? a.explanation ?? '').slice(0, 400)}`) }
      if (!problems.some(p => p.startsWith(where))) problems.push(`${where}: ${c.title} is ${c.score}`)
    }
  }
  for (const p of problems) console.log('PROBLEM', p)
  failed = problems.length > 0
  console.log(failed ? 'FAIL' : 'PASS')
} catch (err) { failed = true; console.error('FAIL', err) } finally { await cleanUp() }
process.exit(failed ? 1 : 0)
