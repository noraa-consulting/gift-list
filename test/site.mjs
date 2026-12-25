// What every test that needs a running site shares: servers, throwaway copies, the second address and a browser.
// Everything opened here is closed again by cleanUp(), also when a test fails or is interrupted.
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { createServer } from 'node:http'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join, resolve } from 'node:path'
import { chromium } from 'playwright-core'

const browsers = [], pages = [], servers = [], folders = []
export const pause = ms => new Promise(r => setTimeout(r, ms))
export const remove = dir => rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
export function folder(name) { const dir = mkdtempSync(join(tmpdir(), `gift-list-${name}-`)); folders.push(dir); return dir }

let closing
export const cleanUp = () => closing ??= (async () => {
  await Promise.all(browsers.map(b => b.close().catch(() => {})))
  for (const p of pages) { p.close(); p.closeAllConnections() }
  await Promise.all(servers.map(stop))
  folders.forEach(remove)
})()
for (const s of ['SIGINT', 'SIGTERM']) process.once(s, async () => { await cleanUp(); process.exit(1) })

/* ---------- The real server, on this computer ---------- */
const answers = url => fetch(url).then(r => r.status < 500, () => false)
// `dir` is where it keeps its data, so the same one can be started again. `quick` seals entries after 0.3 seconds.
export async function start(port, { key, dir = folder('data'), cwd = '.', config, quick = true } = {}) {
  const url = `http://localhost:${port}`
  for (let i = 0; await answers(url); i++) { if (i > 20) throw new Error(`Something else is already using ${url}. Stop it first, or these checks would be about that instead.`); await pause(250) } // one we just stopped may need a moment
  if (closing) throw new Error('Already closing down')
  const vars = [key && `HOST_KEY:${key}`, key && quick && 'SEAL_AFTER_MS:300'].filter(Boolean)
  const child = spawn(resolve('node_modules/.bin/wrangler'), ['dev', ...(config ? ['--config', config] : []), '--port', port, '--inspector-port', port + 1000, '--persist-to', dir, '--show-interactive-dev-session=false', ...(vars.length ? ['--var', ...vars] : [])],
    { cwd, stdio: ['ignore', 'pipe', 'pipe'], detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } })
  let log = ''
  for (const out of [child.stdout, child.stderr]) out.on('data', d => { log += d })
  const server = { url, dir, child, log: () => log }
  servers.push(server)
  for (let i = 0; !await answers(url); i++) {
    if (child.exitCode !== null || i > 160) throw new Error(`The test server at ${url} did not start:\n${log}`)
    await pause(250)
  }
  return server
}
export const stop = ({ child }) => new Promise(r => {
  if (child.exitCode !== null || child.signalCode) return r()
  const end = how => { try { process.kill(-child.pid, how) } catch { r() } }, force = setTimeout(end, 5000, 'SIGKILL')
  child.once('exit', () => { clearTimeout(force); r() }); end('SIGTERM')
})

/* ---------- Throwaway copies, so nothing test-only can end up on the live site ---------- */
export function copyProject(name) {
  const dir = folder(name), at = f => join(dir, f)
  for (const f of ['public', 'src', 'relay', 'scripts', 'package.json', 'wrangler.jsonc']) cpSync(f, at(f), { recursive: true })
  symlinkSync(resolve('node_modules'), at('node_modules'))
  const swap = (f, ...pairs) => { let s = readFileSync(at(f), 'utf8'); for (const [a, b] of pairs) { assert(a instanceof RegExp ? a.test(s) : s.includes(a), `${f} has changed: ${a}. Update the test that swaps this.`); s = s.replace(a, b) } writeFileSync(at(f), s) }
  return { dir, at, swap, allowManySaves: () => swap('wrangler.jsonc', ['"limit": 100', '"limit": 5000']) }
}
// The second address, made from a copy the way it's really published, and served from a folder like GitHub Pages does.
export function secondAddress({ dir, at }, address) {
  assert.equal(spawnSync('node', ['scripts/copy-site.mjs', 'copy'], { cwd: dir }).status, 0, 'The second address could not be made')
  const { pathname: base, port, hostname } = new URL(address)
  servePage(port, hostname, (q, a) => {
    const path = new URL(q.url, address).pathname, asked = at(join('copy', path.startsWith(base) ? path.slice(base.length) || 'index.html' : '-')), file = existsSync(asked) ? asked : `${asked}.html`
    if (!existsSync(file)) { a.writeHead(404); return a.end() }
    a.writeHead(200, { 'Content-Type': { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.json': 'application/json' }[extname(file)] ?? 'text/plain' }); a.end(readFileSync(file))
  })
}
export function servePage(port, hostname, answer) { pages.push(createServer(answer).listen(port, hostname)) }

/* ---------- Browsers ---------- */
// CHROMIUM can name a browser to use. Otherwise: the one Playwright installed, or the computer's own.
export async function openBrowser(options) {
  const own = process.env.CHROMIUM ?? (existsSync(chromium.executablePath()) ? undefined : spawnSync('which', ['chromium']).stdout.toString().trim() || undefined)
  const browser = await chromium.launch({ executablePath: own, handleSIGINT: false, handleSIGTERM: false, ...options })
  browsers.push(browser)
  return browser
}
export const noRelays = where => where.routeWebSocket(/^wss:/, ws => ws.close()) // never contact public relays

/* ---------- A list of checks that stops at the first one that fails ---------- */
export async function suite(work) {
  let done = 0
  try {
    await work((name, ok) => { assert(ok, name); done++; console.log('ok  ', name) })
    console.log(`PASS: ${done} checks`)
  } catch (err) {
    process.exitCode = 1; console.error('FAIL', err)
    for (const p of browsers.flatMap(b => b.contexts()).flatMap(c => c.pages())) console.error(p.url().slice(0, 45), '|', (await Promise.race([p.evaluate(() => document.body?.innerText.slice(0, 260)), pause(2000)]).catch(() => '') ?? '').replaceAll('\n', ' / '))
    for (const s of servers) console.error(`--- ${s.url}\n${s.log().slice(-1500)}`)
  } finally { await cleanUp() }
  process.exit()
}
