// Puts every shop in src/shops into one small file for the page, public/shops.js, and lets the page contact exactly those shops.
// A test checks that both are up to date.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { shops } from '../src/shops/index.js'

export const hosts = key => [...new Set(shops.flatMap(s => s[key] ?? []))].sort()
export async function made() {
  const { outputFiles } = await build({ entryPoints: ['src/shops/index.js'], bundle: true, format: 'esm', minify: true, charset: 'utf8', write: false, banner: { js: '// Made by `npm run shops` from src/shops, which is where to read or change it.' } })
  const files = { 'public/shops.js': outputFiles[0].text }
  const allow = (file, rule, list) => { files[file] = readFileSync(file, 'utf8').replace(new RegExp(`${rule} [^;"]*`), found => [...found.split(' ').filter(s => !s.startsWith('https:')), ...list].join(' ')) }
  allow('public/_headers', 'img-src', hosts('pictureHost'))
  // Only the pages where a list can be made ask shops anything: index.html, and the ones made from it.
  for (const f of readdirSync('public').filter(f => f.endsWith('.html'))) if (readFileSync(`public/${f}`, 'utf8').includes('src="app.js"')) allow(`public/${f}`, 'connect-src', hosts('askHost'))
  return files
}
// docs/shops.md: the ranking, and what each shop's own examples show we can get from it.
export async function table() {
  const ranked = JSON.parse(readFileSync('docs/shops.json', 'utf8')), show = n => n >= 1000 ? `${+(n / 1000).toPrecision(3)} billion` : `${+n.toPrecision(3)} million`, yes = x => (x ? 'yes' : '–')
  const does = async id => {
    const file = `test/shops/${id}.mjs`
    if (!existsSync(file)) return '– | – | –'
    const { links } = (await import(`../${file}`)).default
    return [links.some(l => l.name || l.says?.name), links.some(l => l.picture || l.says?.picture), links.some(l => l.says?.price)].map(yes).join(' | ')
  }
  const rows = await Promise.all(ranked.map(async (r, n) => `| ${n + 1} | ${r.name} | ${show(r.millions)} | ${r.basis} | ${r.how}. [Source](${r.source}) | ${await does(r.id)} |`))
  const extra = await Promise.all([['bestbuy', 'Best Buy (US)'], ['darntough', 'Darn Tough']].map(async ([id, name]) => `| | ${name} | not found | | Not ranked | ${await does(id)} |`))
  return `${readFileSync('docs/shops-intro.md', 'utf8').trim()}

| | Shop | Orders a year | Basis | How we got the number | Name | Picture | Price |
|---|---|---|---|---|---|---|---|
${[...rows, ...extra].join('\n')}
`
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [file, text] of Object.entries({ ...await made(), 'docs/shops.md': await table() })) writeFileSync(file, text)
  console.log(`Made public/shops.js, with ${shops.length} shops`)
}
