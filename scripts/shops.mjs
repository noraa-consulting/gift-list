// Puts every shop in src/shops into one small file for the page, public/shops.js, and lets the page contact exactly those shops.
// A test checks that both are up to date.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { shops } from '../src/shops/index.js'

export const hosts = key => [...new Set(shops.flatMap(s => s[key] ?? []))].sort()
export async function made() {
  // The page doesn't need shops whose links the general rules already read as well as we can.
  const index = readFileSync('src/shops/index.js', 'utf8'), files = Object.fromEntries([...index.matchAll(/^import (\w+) from '\.\/([\w-]+\.js)'/gm)].map(m => [m[1], m[2]]))
  const order = index.match(/export const shops = \[([^\]]*)\]/)[1].match(/\w+/g), special = order.filter((_, n) => ['open', 'title', 'picture', 'ask'].some(k => shops[n][k]))
  const entry = `${special.map(s => `import ${s} from './${files[s]}'`).join('\n')}\nexport const shops = [${special.join(', ')}]`
  const { outputFiles } = await build({ stdin: { contents: entry, resolveDir: 'src/shops' }, bundle: true, format: 'esm', minify: true, charset: 'utf8', write: false, banner: { js: '// Made by `npm run shops` from src/shops, which is where to read or change it.' } })
  const out = { 'public/shops.js': outputFiles[0].text }
  const allow = (page, rule, list) => page.replace(new RegExp(`(?<=content="[^"]*)${rule} [^;"]*`), found => [...found.split(' ').filter(s => !s.startsWith('https:')), ...list].join(' '))
  // Only the pages that show lists need shops: index.html, and the ones made from it.
  for (const f of readdirSync('public').filter(f => f.endsWith('.html')).map(f => `public/${f}`)) {
    const page = readFileSync(f, 'utf8')
    if (page.includes('src="app.js"')) out[f] = allow(allow(page, 'img-src', hosts('pictureHost')), 'connect-src', hosts('askHost'))
  }
  return out
}
// docs/shops.md: the ranking, and what each shop's own examples show we can get from it.
export async function table() {
  const ranked = JSON.parse(readFileSync('docs/shops.json', 'utf8')), show = n => n >= 1000 ? `${+(n / 1000).toPrecision(3)} billion` : `${+n.toPrecision(3)} million`, yes = x => (x ? 'yes' : '–')
  const does = async (id, refuses) => { // `refuses`: it has answered, but often doesn't
    const file = `test/shops/${id}.mjs`
    if (!existsSync(file)) return '– | – | –'
    const { links } = (await import(`../${file}`)).default
    return [links.some(l => l.name || l.says?.name), links.some(l => l.picture || l.says?.picture), links.some(l => l.says?.price)].map((x, n) => x && n && refuses ? 'at times' : yes(x)).join(' | ')
  }
  const rows = await Promise.all(ranked.map(async (r, n) => `| ${n + 1} | ${r.name} | ${show(r.millions)} | ${r.basis} | ${r.how}. [Source](${r.source}) | ${await does(r.id)} |`))
  const extra = await Promise.all([['bestbuy', 'Best Buy (US)'], ['darntough', 'Darn Tough']].map(async ([id, name]) => `| | ${name} | not found | | Not ranked | ${await does(id)} |`))
  const more = JSON.parse(readFileSync('docs/shops-more.json', 'utf8')), list = async those => (await Promise.all(those.map(async s => `| ${s.name} | ${s.site} | ${s.rank.toLocaleString('en-US')} | ${await does(s.id, s.refuses)} |`))).join('\n')
  return `${readFileSync('docs/shops-intro.md', 'utf8').trim()}

| | Shop | Orders a year | Basis | How we got the number | Name | Picture | Price |
|---|---|---|---|---|---|---|---|
${[...rows, ...extra].join('\n')}

# The next busiest shops

These are in the order of how popular each website is, not how much it sells, because most shops don't publish that. The number is the site's place in [Tranco](https://tranco-list.eu), a public list of the world's most popular websites made for research: the middle one of its daily places in the 30 days to 24 December 2026. We looked up nearly 1,000 well-known shops, so a busy one we didn't think of could be missing. For a company with several addresses, it's the best one's place. The number is for the whole website, so companies such as Microsoft and Apple are high for more than their shops.

**At times** means the shop has answered us, but often refuses. Then the name still comes from the link.

| Shop | Website | Place | Name | Picture | Price |
|---|---|---|---|---|---|
${await list(more.filter(s => !s.extra))}

Fitbit, Fujifilm and Raspberry Pi were left out because they send buyers to other shops, Veepee because only members can see its products, and Torrid because it turned us away and we found no product link to test with.

# Less busy shops that give everything

These aren't among the busiest, but they let a web page ask for the name, picture and price, so they were easy to add.

| Shop | Website | Place | Name | Picture | Price |
|---|---|---|---|---|---|
${await list(more.filter(s => s.extra))}
`
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [file, text] of Object.entries({ ...await made(), 'docs/shops.md': await table() })) writeFileSync(file, text)
  console.log(`Made public/shops.js, with ${shops.length} shops`)
}
