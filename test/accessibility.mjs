// Opens every screen in a real browser, in every look and at three widths, and checks it with axe.
// Runs on a throwaway copy, so nothing test-only can end up on the live site. Shops are never contacted.
import { draw } from '../scripts/previews.mjs'
import { cpSync, readFileSync } from 'node:fs'
import { cleanUp, copyProject, noRelays, openBrowser, start } from './site.mjs'

const widths = [320, 740, 1280], port = 8913, site = `http://localhost:${port}`
let failed = false
try {
  const { dir, at, allowManySaves } = copyProject('a11y')
  cpSync('test/accessibility.js', at('public/vendor/audit-test-only.js'))
  cpSync('node_modules/axe-core/axe.min.js', at('public/vendor/axe-test-only.js'))
  allowManySaves()
  await start(port, { key: '1'.repeat(64), cwd: dir, quick: false })
  const browser = await openBrowser()
  const problems = [], picture = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500"><rect width="500" height="500" fill="#999"/></svg>')
  // Each width gets its own browser session, so they can be checked side by side.
  await Promise.all(widths.map(async width => {
    const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width, height: 800 } })
    page.on('pageerror', e => problems.push(`Error on the page: ${e.message}`))
    await page.route(url => url.origin !== site, r => r.request().resourceType() === 'image'
      ? r.fulfill({ contentType: 'image/svg+xml', headers: { 'access-control-allow-origin': '*' }, body: picture }) : r.abort())
    await noRelays(page)
    await page.goto(site)
    await page.evaluate(async () => { window.A = await import('/vendor/audit-test-only.js'); await A.build() })
    const { screens, bad } = await page.evaluate(() => A.audit())
    if (screens !== 59) problems.push(`${width}: expected 59 screens, got ${screens}`)
    problems.push(...bad.map(b => `${width} wide: ${b}`))
    console.log(`${width} pixels wide: ${screens} screens, ${bad.length} problems`)
    // The pages that are only words
    for (const path of ['/how-it-works', '/nerds']) {
      await page.goto(site + path)
      if (path === '/nerds') await page.waitForFunction(() => /segments/.test(document.querySelector('#numbers').textContent) && /Seals/.test(document.querySelector('#here').textContent))
      await page.evaluate(`${readFileSync('node_modules/axe-core/axe.min.js', 'utf8')}; 0`)
      problems.push(...await page.evaluate(async () => [...(await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map(v => `${v.id} ${v.nodes[0].target}`), ...(document.documentElement.scrollWidth > innerWidth ? ['scrolls sideways'] : [])]).then(all => all.map(p => `${path}, ${width} wide: ${p}`)))
    }
  }))
  // The pictures chat apps show for a link. What they say is also in the page's title and description for those apps: see found.test.mjs.
  const previews = await draw({ keep: false })
  for (const [theme, least] of previews) if (least < 4.5) problems.push(`The words in the preview picture for ${theme} are too hard to read: ${least.toFixed(1)}`)
  console.log(`${previews.length} preview pictures checked`); if (!previews.length) problems.push('No preview pictures were checked')
  for (const p of new Set(problems)) console.log('PROBLEM', p)
  failed = problems.length > 0
  console.log(failed ? 'FAIL' : 'PASS: no accessibility problems found')
} catch (err) { failed = true; console.error(err) } finally { await cleanUp() }
process.exit(failed ? 1 : 0)
