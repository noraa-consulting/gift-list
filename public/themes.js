// How a list looks. Everything about a theme is data in themes/, so adding one needs no code: see docs/themes.md.
// A list stores its occasion (`look`) and its theme's name (`theme`). A device that doesn't know the theme shows the occasion's standard one.
import { drawn, parcel } from './art.js'

// Used for the start page, and if the themes can't be read.
const plain = { id: 'general', name: 'Wrapped presents', occasion: 'general', layout: 'row', art: 'general', style: {} }
const all = await fetch('themes/index.json').then(r => (r.ok ? r.json() : null)).catch(() => null) ?? { occasions: [{ id: 'general', label: 'Any occasion', standard: 'general' }], themes: [plain] }
export const occasions = all.occasions
const byId = new Map(all.themes.map(t => [t.id, t]))

export const occasionOf = d => occasions.find(o => o.id === d?.look) ?? occasions[0]
export function themeOf(d) {
  const o = occasionOf(d), t = byId.get(d?.theme)
  return t?.occasion === o.id ? t : byId.get(o.standard) ?? plain
}
// The themes on offer today. One that's out of season or retired still works for lists that have it, and stays on offer to those.
export function choices(occasion, current, today = new Date()) {
  const day = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  const inSeason = t => !t.from || (t.from <= t.until ? day >= t.from && day <= t.until : day >= t.from || day <= t.until)
  return all.themes.filter(t => t.occasion === occasion && (t.id === current || t.id === occasionOf({ look: occasion }).standard || (!t.retired && inSeason(t))))
}

// Pictures are shown as pictures, never put into the page, so nothing inside one can run.
const own = (t, file) => `themes/${t.id}/${file}`
const has = t => typeof t.art === 'object'
export function wear(t) {
  document.body.className = `gl l-${t.layout}`
  for (const name of [...document.body.style]) document.body.style.removeProperty(name)
  for (const [name, value] of Object.entries(t.style)) document.body.style.setProperty(`--${name}`, value)
}
export const headerArt = (t, years) => has(t) ? `<img class="art" src="${own(t, t.art.header)}" alt="">` : drawn[t.art].header(years)
export const icon = t => has(t) ? `<img src="${own(t, t.art.icon)}" width="56" height="56" alt="">` : drawn[t.art].icon
export const artLast = t => t.layout === 'side' || !!drawn[t.art]?.artLast
export const papers = t => has(t) ? t.art.papers.length : 4
export const wrapped = (t, paper, shape, tie) => has(t)
  ? parcel({ paper: `<image href="${own(t, t.art.papers[paper])}" width="120" height="120" preserveAspectRatio="xMidYMid slice"/>`, bow: t.art.bow && `<image href="${own(t, t.art.bow)}" x="-32" y="-26" width="64" height="52"/>`, cross: t.art.cross }, shape, tie)
  : parcel(t.art, shape, tie, paper)
