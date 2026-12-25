// After publishing: asks Google's PageSpeed Insights about the live start page, and warns about anything short of perfect, including checks Google
// has added since. The site is already live by then, so this never undoes anything. It needs a free key: PAGESPEED_KEY (see DESIGN.md).
import { appendFileSync } from 'node:fs'
import { HOME } from '../public/where.js'
const key = process.env.PAGESPEED_KEY, categories = ['PERFORMANCE', 'ACCESSIBILITY', 'BEST_PRACTICES', 'SEO', 'AGENTIC_BROWSING'], lines = []
const warn = text => console.log(`::warning title=PageSpeed::${text.replace(/[\r\n%]+/g, ' ')}`) // shows up on the run's page on GitHub
if (!key) { console.log('No PAGESPEED_KEY, so the live page wasn’t checked'); process.exit(0) }
for (const strategy of ['mobile', 'desktop']) {
  try {
    const url = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed')
    url.searchParams.set('url', `${HOME}/`); url.searchParams.set('strategy', strategy)
    for (const c of categories) url.searchParams.append('category', c)
    const res = await fetch(url, { headers: { 'X-Goog-Api-Key': key }, signal: AbortSignal.timeout(120_000) }) // in a header, so it never ends up in an address or a log
    if (!res.ok) throw new Error(`PageSpeed answered ${res.status}`)
    const { lighthouseResult: { categories: got, audits, lighthouseVersion } } = await res.json(), device = strategy === 'mobile' ? 'Phone' : 'Computer'
    lines.push(`| ${device} | ${Object.values(got).map(c => `${c.title} ${Math.round(c.score * 100)}`).join(', ')} | ${lighthouseVersion} |`)
    for (const c of Object.values(got)) for (const { id, weight } of c.auditRefs) { const a = audits[id]; if (weight && a.score !== null && a.score < .9) warn(`${device}, ${c.title}: ${a.title} ${a.displayValue ?? ''}`) }
  } catch (err) { warn(`Couldn’t check the live page (${strategy}): ${err.message}`) }
}
const report = `### PageSpeed Insights, live start page\n\n| | Scores | Lighthouse |\n|---|---|---|\n${lines.join('\n')}\n`
console.log(report)
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report)
