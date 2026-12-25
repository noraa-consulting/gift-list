// Makes the copy of the page that's served by GitHub, in ./copy. GitHub can't send our security headers, so they go in the page itself.
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { HOME } from '../public/where.js'
const out = process.argv[2] ?? 'copy'
rmSync(out, { recursive: true, force: true })
cpSync('public', out, { recursive: true, filter: f => !f.endsWith('_headers') && !f.endsWith('-test-only.js') })
const rules = readFileSync('public/_headers', 'utf8').match(/Content-Security-Policy: (.+)/)[1].split('; ')
  .filter(r => !r.startsWith('frame-ancestors')) // only works as a header. app.js refuses to run inside another page
  .map(r => (r.startsWith('connect-src') ? `${r} ${HOME} ${HOME.replace('http', 'ws')}` : r)).join('; ')
const page = readFileSync('public/index.html', 'utf8'), ready = page.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${rules}">\n<meta name="referrer" content="no-referrer">`)
if (ready === page) throw new Error('index.html has changed. Update this script.')
writeFileSync(`${out}/index.html`, ready); writeFileSync(`${out}/.nojekyll`, '')
console.log(`Made ${out}`)
