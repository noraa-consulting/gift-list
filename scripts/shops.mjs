// Puts every shop in src/shops into one small file for the page, public/shops.js, and lets the page contact exactly those shops.
// A test checks that both are up to date.
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { shops } from '../src/shops/index.js'

export const hosts = key => [...new Set(shops.flatMap(s => s[key] ?? []))].sort()
export async function made() {
  const { outputFiles } = await build({ entryPoints: ['src/shops/index.js'], bundle: true, format: 'esm', minify: true, charset: 'utf8', write: false, banner: { js: '// Made by `npm run shops` from src/shops, which is where to read or change it.' } })
  let rules = readFileSync('public/_headers', 'utf8')
  const allow = (rule, others, list) => { rules = rules.replace(new RegExp(`${rule} [^;]*`), found => [rule, ...found.split(' ').slice(1).filter(others), ...list].join(' ')) }
  allow('img-src', s => !s.startsWith('https:'), hosts('pictureHost'))
  allow('connect-src', s => !s.startsWith('https:'), hosts('askHost'))
  return { 'public/shops.js': outputFiles[0].text, 'public/_headers': rules }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [file, text] of Object.entries(await made())) writeFileSync(file, text)
  console.log(`Made public/shops.js, with ${shops.length} shops`)
}
