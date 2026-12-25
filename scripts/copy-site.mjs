// Makes the copy of the page that's served by GitHub, in ./copy. GitHub can't send our security headers, so they go in the page itself.
import { cpSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { HOME } from '../public/where.js'
const out = process.argv[2] ?? 'copy'
// Only the main address should be found, by search engines and by AI assistants. If it ever closes for good, take out noindex below.
const forFinding = /\/(robots\.txt|sitemap\.xml|llms\.txt|[0-9a-f]{32}\.txt|\.well-known)$/
rmSync(out, { recursive: true, force: true })
cpSync('public', out, { recursive: true, filter: f => !f.endsWith('_headers') && !f.endsWith('-test-only.js') && !forFinding.test(f) })
const rules = readFileSync('public/_headers', 'utf8').match(/Content-Security-Policy: (.+)/)[1].split('; ')
  .filter(r => !r.startsWith('frame-ancestors')) // only works as a header. app.js refuses to run inside another page
  .map(r => (r.startsWith('connect-src') ? `${r} ${HOME} ${HOME.replace('http', 'ws')}` : r)).join('; ')
for (const f of readdirSync('public').filter(f => f.endsWith('.html'))) {
  const page = readFileSync(`public/${f}`, 'utf8'), ready = page.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${rules}">\n<meta name="referrer" content="no-referrer">\n<meta name="robots" content="noindex">`)
  const own = ready.replace(/content="img-src [^"]*connect-src 'self'/, `$& ${HOME} ${HOME.replace('http', 'ws')}`)
  if (ready === page || own === ready) throw new Error(`${f} has changed. Update this script.`)
  writeFileSync(`${out}/${f}`, own)
}
writeFileSync(`${out}/.nojekyll`, '')
console.log(`Made ${out}`)
