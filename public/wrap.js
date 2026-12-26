// Draws a gift nobody has seen before. Its shape, size, paper, colours and ribbon all come from the gift's id, so everyone sees the
// same one, every time. The id is only counted with, never put into the drawing, and nothing else about the gift is looked at.
// Colours only ever come from the theme.
import { paper, picturePaper } from './papers.js'

/* ---------- Chance that comes out the same for everyone ---------- */
// Whole numbers only, so every browser agrees. Each part of a gift has its own, so changing how bows are drawn won't change anyone's paper.
// random(id, 'bow') gives r: r(1, 6) is a whole number from 1 to 6, and r.pick(list) is one of a list.
export function random(id, part) {
  let s = 0x811c9dc5
  for (const c of `${part}:${id}`) s = Math.imul(s ^ c.codePointAt(0), 0x01000193) // FNV-1a
  const r = (lo, hi) => { // Mulberry32
    s = s + 0x6d2b79f5 | 0
    let t = Math.imul(s ^ s >>> 15, s | 1)
    t ^= t + Math.imul(t ^ t >>> 7, t | 61)
    return lo + Math.floor(((t ^ t >>> 14) >>> 0) / 4294967296 * (Math.floor(hi) - lo + 1))
  }
  r.pick = list => list[r(0, list.length - 1)]
  return r
}
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')

/* ---------- Colours: which of a theme's own go together ---------- */
// How different two colours look (OKLab distance, 0 to 1), to someone who sees every colour or to someone with one of three kinds of
// colour blindness, whichever is worst. The ribbon shows that a gift has been picked, so everyone has to be able to see it.
const rgb = hex => { const h = hex.length === 4 ? hex.replace(/[^#]/g, '$&$&') : hex; return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)) }
const times = (m, c) => m.map(r => r[0] * c[0] + r[1] * c[1] + r[2] * c[2])
const blind = [ // Machado and others, 2009: red, green, blue
  [[.1523, 1.0526, -.2049], [.1145, .7863, .0992], [-.0039, -.0481, 1.052]],
  [[.3673, .8607, -.228], [.2801, .6725, .0474], [-.0118, .0429, .9689]],
  [[1.2555, -.0767, -.1788], [-.0784, .9308, .1476], [.0047, .6914, .3039]]]
const lab = c => times([[.2105, .7936, -.0041], [1.978, -2.4286, .4506], [.0259, .7828, -.8087]], times([[.4122, .5363, .0514], [.2119, .6807, .1074], [.0883, .2817, .63]], c).map(Math.cbrt))
const far = (a, b) => Math.min(...a.views.map((v, i) => Math.hypot(...v.map((n, k) => n - b.views[i][k]))))

// Every mix of colours a theme allows, worked out once.
const known = new WeakMap()
function mixes({ style: s, art }) {
  const get = k => { const c = s[k] && rgb(s[k]); return c && { css: `var(--${k})`, views: [c, ...blind.map(m => times(m, c).map(v => Math.min(1, Math.max(0, v))))].map(lab) } }
  const some = list => list.map(get).filter(Boolean), six = some(['p1', 'p2', 'p3', 'p4', 'p5', 'p6'])
  const own = six.length > 2 ? six : some(['accent', 'head-bg', 'head-soft', 'ink', 'alert', 'accent-soft'])
  const stages = some(['stage', 'stage-2', 'stage-3', 'stage-4']), clear = c => stages.every(b => far(c, b) >= .1) // stands out from the box behind it
  const h = get('ribbon') ?? get('ink'), v = get('ribbon-v') ?? h, r2 = get('ribbon-2') ?? h
  // The theme's own ribbon wins wherever it can be seen. A bow that's a picture can't change colour, so there it's the only one.
  const ties = [[v, h], ...(art?.bow ? [] : [h, r2, ...own.filter(clear)].map(c => [c, c]))]
  const dress = (tie, front) => ({ ribbonV: tie[0].css, ribbon: tie[1].css, ribbon2: ([r2, v, ...own].find(c => far(c, tie[1]) >= .1) ?? tie[1]).css, front: front ?? !clear(tie[1]) })
  for (const need of [.15, .1, .05, 0]) {
    const papers = own.map(bg => {
      const all = own.filter(c => c !== bg && far(c, bg) >= need).flatMap(main => {
        const n = ties.findIndex(t => t.every(c => far(c, bg) >= need && far(c, main) >= need))
        if (n < 0) return []
        const accents = own.filter(c => c !== main && far(c, bg) >= need && [main, ...ties[n]].every(o => far(c, o) >= need * .66))
        return { n, bg: bg.css, main: main.css, accents: (accents.length ? accents : [main]).map(c => c.css), edge: clear(bg) ? '' : (clear(main) ? main : ties[n][1]).css, ...dress(ties[n]) }
      })
      return all.some(m => m.n < 3) ? all.filter(m => m.n < 3) : all
    }).filter(all => all.length)
    if (papers.length > 1 || !need) return { papers, own: { edge: '', ...dress(ties[0]) } }
  }
}
// If the themes couldn't be read, there's only the plain look in style.css.
const plain = { papers: [[{ bg: 'var(--p1)', main: 'var(--p5)', accents: ['var(--p2)'], edge: '', ribbonV: 'var(--ribbon)', ribbon: 'var(--ribbon)', ribbon2: 'var(--p5)' }]] }
const mixesOf = t => { if (!known.has(t)) known.set(t, t.style.stage ? mixes(t) : plain); return known.get(t) }

/* ---------- Shapes ---------- */
const base = 110 // every gift stands here
const round = v => typeof v === 'number' ? Math.round(v * 10) / 10 : v ?? ''
const p = (text, ...values) => String.raw({ raw: text }, ...values.map(round)) // rounds every number put into it
const rect = (x, y, w, h) => p`M${x} ${y}h${w}v${h}h${-w}Z`
const side = (x, y, w, h, s = 9) => rect(x + w - s, y, s, h) // the darker strip down the right

// Each gives an outline (d), its size, and what to darken, lighten or crease. cx and cy are where the bands meet, if not in the usual place.
const kinds = {
  box(r, lid) {
    const w = r(lid ? 58 : 44, 104), h = r(36, Math.min(80, Math.floor(6800 / w))), x = 60 - w / 2, y = base - h, cx = w > 80 && r(0, 9) < 4 ? x + w * .32 : 60
    if (!lid) return { w, h, cx, d: rect(x, y, w, h), dark: side(x, y, w, h), light: p`M${x} ${y}L${x + w * r(35, 65) / 100} ${y + h * .3} ${x + w} ${y}Z` } // the paper’s folded end
    const l = Math.max(11, h * .24), b = h - l
    return { w, h, cx, cy: y + l + b / 2, d: rect(x, y, w, l) + rect(x + 4, y + l - 1, w - 8, b + 1), light: rect(x, y, w, l),
      dark: side(x, y, w, l) + rect(x + 4, y + l, w - 8, 3.5) + side(x + 4, y + l + 3.5, w - 8, b - 3.5) }
  },
  lidded: r => kinds.box(r, true),
  // Wide ones are hat boxes, narrow ones are tubes.
  round(r) {
    const wide = r(0, 9) < 6, w = wide ? r(72, 98) : r(38, 50), h = wide ? r(46, 62) : r(68, 80), x = 60 - w / 2, y = base - h, k = w * .1, t = y + k, m = y + h * .52
    const curve = (y, up = 0) => p`M${x} ${y}a${w / 2} ${k} 0 0 ${up} ${w} 0`
    return { w, h, cy: m + k, top: t, d: curve(t, 1) + p`V${base - k}a${w / 2} ${k} 0 0 1 ${-w} 0Z`, across: curve(m),
      dark: side(x, y, w, h, w * .16), light: curve(t, 1) + p`a${w / 2} ${k} 0 0 1 ${-w} 0Z` + rect(x + w * .1, t + k, w * .1, h), lines: curve(t + 11) }
  },
  bag(r) {
    const w = r(54, 80), h = r(58, 72), x = 60 - w / 2, y = base - h, g = w * .18
    return { w, h, d: rect(x, y, w, h), light: rect(x, y, w, 8), dark: side(x, y, w, h, g) + p`M${x + w - g} ${base}l${g / 2}-14V${y}h${g / 2}V${base}Z`,
      back: p`<path d="M${60 - w * .22} ${y + 2}v-6a${w * .22} 18 0 0 1 ${w * .44} 0v6" fill="none" stroke="var(--soft)" stroke-width="3.5"/>` }
  },
  stack(r) {
    const w = r(82, 102), h = r(32, 42), W = w * r(50, 70) / 100, H = r(26, 36), x = 60 - w / 2, m = base - h, cx = 60 + r(-8, 8), X = cx - W / 2
    return { w, h: h + H, cx, cy: m + h / 2, bow: W, d: rect(x, m, w, h) + rect(X, m - H, W, H), light: rect(X, m - H, W, H), dark: side(x, m, w, h) + side(X, m - H, W, H) + rect(X, m, W + 4, 3) }
  },
  soft(r) {
    const w = r(80, 100), h = r(48, 62), x = 60 - w / 2, y = base - h, e = x + w, m = y + h / 2, a = r(-3, 3), b = r(-3, 3)
    return { w, h, top: y + 4, light: p`M${x} ${y - 6}H60V${y + 4}Q${x + w * .28} ${y + 7} ${x + 16} ${y + 19}Z`, d: p`M${x + 3} ${y + 7 + a}Q${x + w * .27} ${y - 5 + b} 60 ${y + 4}Q${x + w * .73} ${y - 5 - a} ${e - 3} ${y + 7 - b}Q${e - 7 + a} ${m} ${e} ${base - 6}Q${e - 8} 111 60 109Q${x + 8} 111 ${x} ${base - 6}Q${x + 7 + b} ${m} ${x + 3} ${y + 7 + a}Z`,
      dark: p`M${e} ${y - 9}V111H${e - 30}Q${e - 12} ${m + 6} ${e - 13} ${y - 9}Z`, lines: p`M${x + 5} ${y + 10}l15 11M${x + 4} 102l17-9M${e - 6} ${y + 10}l-14 12M${e - 3} 102l-17-10` }
  },
  sweet(r) {
    const w = r(52, 62), h = r(46, 56), x = 60 - w / 2, y = base - h, e = x + w, m = y + h / 2, f = r(20, 25), s = h * .4, z = p`${s / 2}`
    return { w, h, wide: w + f * 2, cy: m, across: p`M${x} ${m}h${w}`, light: p`M${x + 9} ${y + h * .4}q0-14 13-14v6q-7 0-7 8Z`, dark: p`M${x} ${m}l${-f} ${-s / 2}v${s}ZM${e} ${m}l${f} ${-s / 2}v${s}ZM${e - 16} ${y}Q${e - 8} ${m} ${e - 16} ${base}H${e}V${y}Z`,
      d: p`M${x} ${m - 7}Q${x + 2} ${y} ${x + 18} ${y}H${e - 18}Q${e - 2} ${y} ${e} ${m - 7}L${e + f} ${m - s}l-4 ${z} 4 ${z}-4 ${z} 4 ${z}L${e} ${m + 7}Q${e - 2} ${base} ${e - 18} ${base}H${x + 18}Q${x + 2} ${base} ${x} ${m + 7}L${x - f} ${m + s}l4-${z}-4-${z} 4-${z}-4-${z}Z` }
  },
}
const names = Object.keys(kinds)
const often = [0, 0, 0, 1, 1, 1, 2, 2, 3, 3, 4, 4, 5, 6] // plain things are common, odd ones a treat

/* ---------- Bows: drawn around 0 0, about 60 wide ---------- */
const S = 'var(--stage)' // a thin edge in the colour behind the gift keeps ribbons clear of any paper
const both = art => art + `<g transform="scale(-1 1)">${art}</g>`
const tail = (x, y) => `<path d="M-2 0L${x - 4} ${y}l5-3 3 5L3 0Z"/>`
const bows = {
  general(r, { ribbon: R, ribbon2: R2 }) { // flat ribbon: 2 or 4 loops, solid or open, with or without tails
    const L = 23 + r(0, 7), H = 13 + r(0, 7), d = r(0, 8) - 2, open = r(0, 1), four = !r(0, 2), t = r(0, 2), tx = 10 + r(0, 8), ty = 18 + r(0, 7), k = 4 + r(0, 2)
    const loop = `<path d="M0 0C5${-H} ${L + 2} ${d - H - 3} ${L} ${d - 6} ${L - 1} ${d + 5} 9 3 0 0Z"/>` + (open ? `<path d="M9-3C12${round(-H * .6)} ${L - 5} ${round(d - H * .8)} ${L - 5} ${d - 6}Q${L - 8} ${d - 2} 9-3Z" fill="${S}" stroke="none"/>` : '')
    return `<g fill="${R}" stroke="${S}" stroke-width="1.5" stroke-linejoin="round">${both((t ? tail(tx, ty) : '') + (four ? `<g transform="rotate(-42) scale(.85)">${loop}</g>` : '') + loop)}<rect x="${-k}" y="-5" width="${k * 2}" height="9" rx="${1 + r(0, 3)}"/></g>`
  },
  birthday(r, { ribbon: R, ribbon2: R2 }) { // curling ribbon: a fan of loops and springy ends
    const n = 3 + r(0, 2), wide = 34 + r(0, 11), H = 22 + r(0, 4), curl = r(0, 2), y = 6 + r(0, 2)
    const petals = range(n, i => `<path transform="rotate(${round((i - (n - 1) / 2) * wide)})" d="M0 0C-${H - 6}-${round(H * 1.33)} ${H - 6}-${round(H * 1.33)} 0 0"/>`)
    const d = petals + (curl ? both(`<path d="M0 0c${y + 6}-2 ${y + 10} 6 ${y + 5} 9s-9-2-3-5 13 5 9 ${y + 4}"/>`) : '')
    return `<g fill="none" stroke-linecap="round"><g stroke="${S}" stroke-width="6.4">${d}</g><g stroke="${R}" stroke-width="4">${d}</g></g>`
  },
  christmas(r, { ribbon: R, ribbon2: R2 }) { // a slice or two of dried orange on fir
    const n = 2 + r(0, 1), len = 3 + r(0, 1), turn = 50 + r(0, 24), size = 12 + r(0, 3), parts = 7 + r(0, 2), two = !r(0, 3), lean = r(0, 29) - 15
    const fir = `<path d="M0 0V${len * 7 + 5}${range(len, i => `M${i - 11} ${i * 7 + 14}L0 ${i * 7 + 5} ${11 - i} ${i * 7 + 14}`)}"/>`
    const slice = (x, s) => `<g transform="translate(${x}) rotate(${lean}) scale(${s / 10})" fill="none"><circle r="10" fill="var(--p4)"/><circle r="8.7" fill="var(--p6)"/><circle r="4.6" stroke="var(--p4)" stroke-width="5.6" pathLength="${parts}" stroke-dasharray=".78 .22"/></g>`
    return `<g fill="none" stroke="${R2}" stroke-width="2.8" stroke-linecap="round">${range(n, i => `<g transform="rotate(${round((i - (n - 1) / 2) * (n > 2 ? turn : turn * 2) + (n > 2 ? 180 : 0))})">${fir}</g>`)}</g>${two ? slice(-8, size - 2) + slice(8, size - 3) : slice(0, size)}`
  },
  wedding(r, { ribbon: R, ribbon2: R2 }) { // two ribbons, one of each colour, tied together
    const L = 22 + r(0, 7), H = 13 + r(0, 6), d = r(0, 7), x = 9 + r(0, 11), y = 20 + r(0, 11), four = !r(0, 2), first = r(0, 1)
    const p = `M0 0C8-${H} ${L + 4} ${d - H} ${L} ${d - 3} ${L - 4} ${d + 6} 8 2 0 0 6 ${round(y * .4)} ${x} ${round(y * .6)} ${x} ${y}${four ? `M0 0C1-${H} 13-${H + 12} 14-${H + 3} 14-${H - 4} 6-4 0 0` : ''}`
    const half = (col, flip) => `<g${flip ? ' transform="scale(-1 1)"' : ''}><path d="${p}" stroke="${S}" stroke-width="7.4"/><path d="${p}" stroke="${col}" stroke-width="5"/></g>`
    return `<g fill="none">${first ? half(R, 1) + half(R2) : half(R2) + half(R, 1)}</g>`
  },
  anniversary(r, { ribbon: R, ribbon2: R2 }) { // a rosette with rings like a tree's, a little off-centre
    const n = 2 + r(0, 2), size = 13 + r(0, 3), edge = r(0, 2), t = r(0, 1), x = 9 + r(0, 5), y = 24 + r(0, 4), off = (r(0, 4) - 2) / 2, petals = 9 + r(0, 2)
    return `${t ? `<g fill="${R}" stroke="${S}" stroke-width="1.5">${both(tail(x, y))}</g>` : ''}<circle r="${size + 1.5}" fill="${S}"/><circle r="${size}" fill="${R}"/>${edge ? `<circle r="${size}" fill="none" stroke="${R}" stroke-width="8" stroke-linecap="round" pathLength="${petals}" stroke-dasharray="0 1"/>` : ''}<g fill="none" stroke="${R2}" stroke-width="1.8">${range(n, i => `<circle cx="${round(off * i)}" r="${round((size - 3) * (n - i) / n)}"/>`)}</g>`
  },
}

/* ---------- One gift ---------- */
// tie: 0 loose, 1 one band, 2 tied with a bow. Every choice is made before looking at it, so a gift stays the same as it gets picked.
// The ids inside come from the seed too: a page must look the same, down to its code, whether or not something was picked and hidden.
// `pictures` are the addresses of the theme's own papers, and `ownBow` is its bow, if it brings any.
export function wrap(theme, seed, tie = 0, pictures = [], ownBow = '') {
  const r = part => random(seed, part), id = `w${r('id')(0, 0xffffffff).toString(36)}`, set = typeof theme.art === 'string' ? theme.art : theme.occasion
  const { papers, own } = mixesOf(theme), c = r('colour'), mix = c.pick(c.pick(papers)), accent = c.pick(mix.accents)
  const pictured = pictures.length && c(0, 1), look = pictured ? own : mix // half and half, for a theme with papers of its own
  const art = pictured ? picturePaper(r('paper'), c.pick(pictures)) : paper(r('paper'), set, [mix.bg, mix.main, accent], `${id}p`)

  const shape = r('shape'), { w, h, cx = 60, wide = w, ...s } = kinds[names[shape.pick(often)]](shape), x = 60 - wide / 2, y = base - h, cy = s.cy ?? y + h * .45
  const path = (d, rest) => d ? `<path d="${d}" ${rest}/>` : ''
  const b = r('band'), width = Math.max(7, (theme.style.band ?? 9) * b(85, 125) / 100), trim = b.pick(['', '', `stroke-width="${round(width * .24)}"`, 'stroke-width="1.6" stroke-dasharray="4 3"'])
  const band = (d, colour) => path(d, `stroke="#000" stroke-width="${round(width + 5)}" opacity=".18"`) + path(d, `stroke="${S}" stroke-width="${round(width + 2.4)}"`) + path(d, `stroke="${colour}" stroke-width="${round(width)}"`) + (trim && path(d, `stroke="${look.ribbon2 === colour ? S : look.ribbon2}" ${trim}`))
  const front = look.front || set === 'christmas' || set === 'anniversary', k = r('bow'), lean = k(-8, 8) // where the bands cross, or on top
  const size = Math.min(1, Math.max(.7, (s.bow ?? w) / 76), front ? (base - cy) / 25 : 1) * k(88, 108) / 100
  return `<svg viewBox="0 0 120 120" aria-hidden="true">${p`<rect x="${57 - w / 2}" y="107" width="${w + 6}" height="6" rx="3" opacity=".16"/>${s.back}`}<clipPath id="${id}"><path d="${s.d}"/></clipPath><g clip-path="url(#${id})">${art}${
    path(s.dark, 'opacity=".16"')}${path(s.light, 'fill="#fff" opacity=".22"')}${path(s.lines, 'fill="none" stroke="#000" stroke-width="2.5" opacity=".18"')}${
    path(s.d, look.edge ? `fill="none" stroke="${look.edge}" stroke-width="3"` : 'fill="none" stroke="#000" stroke-width="2.4" opacity=".16"')}${
    tie ? `<g fill="none">${tie > 1 ? band(s.across ?? p`M${x} ${cy}h${wide}`, look.ribbon) : ''}${band(p`M${cx} ${y}V${base}`, look.ribbonV)}</g>` : ''}</g>${
    tie > 1 ? `<g transform="translate(${round(cx)} ${round(front ? cy : s.top ?? y)}) rotate(${lean}) scale(${Math.round(size * 100) / 100})">${ownBow || (bows[set] ?? bows.general)(k, look)}</g>` : ''}</svg>`
}
