// Opens every screen in a real browser, in every look and at three widths, and checks it with axe and Salesforce's Sa11y.
// Runs on a throwaway copy, so nothing test-only can end up on the live site. Shops are never contacted.
import { spawn, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { chromium } from 'playwright-core'

const widths = [320, 740, 1280], port = 8913, site = `http://localhost:${port}`
const dir = mkdtempSync(join(tmpdir(), 'gift-list-a11y-'))
for (const f of ['public', 'src', 'package.json']) cpSync(f, join(dir, f), { recursive: true })
symlinkSync(resolve('node_modules'), join(dir, 'node_modules'))
cpSync('test/accessibility.js', join(dir, 'public/vendor/audit-test-only.js'))
cpSync('node_modules/axe-core/axe.min.js', join(dir, 'public/vendor/axe-test-only.js'))
const settings = readFileSync('wrangler.jsonc', 'utf8'), roomy = settings.replace('"limit": 100', '"limit": 5000') // the check saves a lot at once
if (roomy === settings) throw new Error('The saving limit in wrangler.jsonc has changed. Update this script.')
writeFileSync(join(dir, 'wrangler.jsonc'), roomy)
const headers = readFileSync('public/_headers', 'utf8'), looser = headers.replace("script-src 'self'", "script-src 'self' 'unsafe-eval'").replace(/; require-trusted-types-for[^\n]*/, '') // Sa11y needs this. The other tests use the real rules
if (looser === headers) throw new Error('script-src in _headers has changed. Update this script.')
writeFileSync(join(dir, 'public/_headers'), looser)

let log = '', browser, failed = false
const server = spawn(resolve('node_modules/.bin/wrangler'), ['dev', '--port', port, '--inspector-port', port + 100, '--show-interactive-dev-session=false', '--var', `HOST_KEY:${'1'.repeat(64)}`],
  { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'], detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } })
server.stdout.on('data', d => { log += d }); server.stderr.on('data', d => { log += d })
try {
  for (let i = 0; ; i++) {
    if (server.exitCode !== null || i > 120) throw new Error('The test server did not start:\n' + log)
    try { if ((await fetch(site)).ok) break } catch { /* not up yet */ }
    await new Promise(r => setTimeout(r, 250))
  }
  // CHROMIUM can name a browser to use. Otherwise: the one Playwright installed, or the computer's own.
  const own = process.env.CHROMIUM ?? (existsSync(chromium.executablePath()) ? undefined : spawnSync('which', ['chromium']).stdout.toString().trim() || undefined)
  browser = await chromium.launch({ executablePath: own })
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  const problems = []
  page.on('pageerror', e => problems.push(`Error on the page: ${e.message}`))
  const picture = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500"><rect width="500" height="500" fill="#999"/></svg>')
  await page.route(url => url.origin !== site, r => r.request().resourceType() === 'image'
    ? r.fulfill({ contentType: 'image/svg+xml', headers: { 'access-control-allow-origin': '*' }, body: picture }) : r.abort())
  await page.routeWebSocket(/^wss:/, ws => ws.close()) // never contact public relays
  await page.goto(site)
  await page.evaluate(readFileSync('node_modules/@sa11y/browser-lib/dist/sa11y.min.js', 'utf8') + ';window.sa11y = sa11y; 0')
  await page.evaluate(async () => { window.A = await import('/vendor/audit-test-only.js'); await A.build() })
  for (const width of widths) {
    await page.setViewportSize({ width, height: 800 })
    const { screens, sa11yRuns, bad } = await page.evaluate(() => A.audit())
    if (screens !== 28 || sa11yRuns !== screens) problems.push(`${width}: expected 28 screens checked by both, got ${screens} and ${sa11yRuns}`)
    problems.push(...bad.map(b => `${width} wide: ${b}`))
    console.log(`${width} pixels wide: ${screens} screens, ${bad.length} problems`)
  }
  for (const p of new Set(problems)) console.log('PROBLEM', p)
  failed = problems.length > 0
  console.log(failed ? 'FAIL' : 'PASS: no accessibility problems found')
} catch (err) { failed = true; console.error(err) } finally {
  await browser?.close()
  try { process.kill(-server.pid) } catch { /* already stopped */ }
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
process.exit(failed ? 1 : 0)
