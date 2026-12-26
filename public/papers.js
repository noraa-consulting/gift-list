// Wrapping papers, made up from chance. Each fills 120 x 120, and is coloured only by the theme.
const n = x => +x.toFixed(1)
const steps = (from, to, by, f) => { let s = ''; for (let x = from, i = 0; x < to; x += by, i++) s += f(n(x), i); return s }
const line = (d, colour, width, more = '') => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}"${more}/>`
const fill = (d, colour) => `<path d="${d}" fill="${colour}"/>`
const turn = a => a ? ` transform="rotate(${a} 60 60)"` : ''

// Rows of dashes. The dash pattern starts again on each row, so one short path makes a whole grid: round caps give dots, thick dashes give checks.
const rows = (dx, dy) => steps(-26, 146, dy, (y, i) => `M${n(60 - Math.ceil(86 / dx) * dx - (i % 2 ? dx / 2 : 0))} ${y}H146`)
// Upright stripes would hide the ribbon's upright band, so plain stripes lie flat or slant.
// Stripes in a repeating rhythm of [width, gap after it, colour].
const stripes = (beat, more) => {
  const all = beat.reduce((s, [w, gap]) => s + w + gap, 0)
  let at = 0
  return beat.map(([w, gap, c]) => { const x = at + w / 2; at += w + gap; return line(steps(x - Math.ceil(26 / all) * all, 146, all, x => `M${x}-26V146`), c, w, more) }).join('')
}
// Pictures in a half-drop repeat. None crosses the edge of its tile, so no joins can show.
const tiled = (size, scale, angle, art, id) => `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})scale(${scale})">${art}</pattern><rect width="120" height="120" fill="url(#${id})"/>`
// Pictures about 20 across, drawn from their middle: [path, line width (0 is filled in), lines cut out of it]
const circle = r => `m-${r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0-${2 * r} 0`
const pictures = {
  tree: ['m0-10l7 9h-4l6 8h-18l6-8h-4Z', 0], star: ['m0-10l2.6 6.4 6.9.5-5.3 4.4 1.7 6.7-5.9-3.7-5.9 3.7 1.7-6.7-5.3-4.4 6.9-.5Z', 0],
  flake: ['m0-9v18m-7.8-13.5l15.6 9m0-9l-15.6 9m5.3-12.1l2.5 2.6 2.5-2.6m-5 15.2l2.5-2.6 2.5 2.6', 2],
  orange: [circle(10), 0, circle(7.8) + 'm7.8-7v14m-6-10.5l12 7m0-7l-12 7'], bauble: ['m-2-9h4v3a7.5 7.5 0 1 1-4 0Z', 0],
  balloon: ['m0 3c-10-3-8-13 0-13s10 10 0 13l2 3h-4Zm-.7 3h1.4v4h-1.4Z', 0], candle: ['m-3-1h6v11h-6Zm3-9q6 7 0 7t0-7Z', 0],
  rings: ['m-9.5 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0m7 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0', 1.8], heart: ['m0 8c-14-9-8-18 0-12 8-6 14 3 0 12Z', 0],
  sprig: ['m0 10v-19m0 15q-7 0-7-6 7 0 7 6 7 0 7-6-7 0-7 6m0-7q-6 0-6-6 6 0 6 6 6 0 6-6-6 0-6 6', 1.6],
  target: [circle(9) + 'm4.5 0' + circle(4.5).slice(6), 2.2],
}

const kinds = {
  stripes: (r, [, a, b], { wide = [3, 12], angles = [90] }) => {
    const beat = Array.from({ length: r(1, 3) }, (_, i) => [r(...wide), r(wide[0] + 2, wide[1]), i === 1 ? b : a])
    return stripes(beat, turn(r.pick(angles)))
  },
  plaid: (r, [, a, b]) => {
    const w = r(7, 14), fine = r(0, 1), beat = fine ? [[w, 5, a], [2, w, b]] : [[w, w, a]], tilt = r.pick([0, 0, 45])
    return stripes(beat, ' opacity=".6"' + turn(tilt)) + stripes(beat, ' opacity=".6"' + turn(tilt + 90))
  },
  dots: (r, [, a], { size = [5, 16] }) => { const w = r(...size), d = n(w * r(17, 24) / 10); return line(rows(d, n(d * .8)), a, w, ` stroke-linecap="round" stroke-dasharray="0 ${d}"${turn(r.pick([0, 15, 30, 45]))}`) },
  checks: (r, [, a]) => { const w = r(9, 18), h = r.pick([w, w, w * 2]); return line(rows(w * 2, h), a, h, ` stroke-dasharray="${w}"${turn(r.pick([0, 0, 45]))}`) },
  waves: (r, [, a, b], { zig, width = [3, 6] }) => {
    const p = r(10, 18), up = zig ? r(6, 12) : r(8, 14), w = r(...width), gap = w * 2 + r(5, 9), two = r(0, 1)
    const row = y => `M-9 ${y}` + (zig ? 'l' : `q${p / 2}-${up} ${p} 0t`) + steps(0, 130, p, (_, i) => zig ? `${p} ${i % 2 ? up : -up} ` : `${p} 0 `).trim()
    const set = from => steps(from, 136, gap * (two + 1), row)
    return line(set(0), a, w) + (two ? line(set(gap), b, w) : '')
  },
  scallops: (r, [, a]) => { const s = r(13, 18); return line(steps(s, 121 + s, s, (y, i) => `M${i % 2 ? -s : 0} ${y}a` + steps(i % 2 ? -s : 0, 120, 2 * s, () => `${s} ${s} 0 0 1 ${2 * s} 0 `).trim()), a, r.pick([1.5, 2, 2.5])) },
  // Truchet tiles: one shape, turned one of four ways in each square.
  tiles: (r, [, a, b], { round }) => {
    const s = r.pick([24, 30, 40]), d = ['', '']
    for (let y = 0; y < 120; y += s) for (let x = 0; x < 120; x += s) {
      const [i, j] = [r(0, 1), r(0, 1)], h = i ? -s : s, k = j ? -s : s
      d[r(0, 3) ? 0 : 1] += `M${x + i * s} ${y + j * s}h${h}` + (round ? `a${s} ${s} 0 0 ${i ^ j ? 0 : 1} ${-h} ${k}Z` : `l${-h} ${k}Z`)
    }
    return [a, b].map((c, i) => `<path d="${d[i]}" fill="${c}" stroke="${c}" stroke-width="1"/>`).join('') // the thin line hides joins
  },
  confetti: (r, [, a, b], { dot }) => {
    const d = ['', ''], s = r.pick([15, 17, 20])
    for (let y = 0; y < 120; y += s) for (let x = 0; x < 120; x += s) d[r(0, 2) ? 0 : 1] += `M${x + r(3, s - 3)} ${y + r(3, s - 3)}` + (dot ? 'h0' : r.pick(['h6', 'v6', 'l4 4', 'l4-4', 'l5 2', 'l-2 5']))
    return line(d[0], a, dot ? 4 : 3.5, ' stroke-linecap="round"') + line(d[1], b, dot ? 7 : 3.5, ' stroke-linecap="round"')
  },
  lattice: (r, [, a, b]) => { const s = r(13, 22), t = turn(45); return stripes([[1.4, s - 1.4, a]], t) + stripes([[1.4, s - 1.4, a]], turn(135)) + line(steps(.7 - 2 * s, 146, s, y => `M${n(.7 - 2 * s)} ${y}H146`), b, r(4, 6), ` stroke-linecap="round" stroke-dasharray="0 ${s}"${t}`) },
  // Growth rings, seen from a corner of the log
  growth: (r, [, a, b]) => { const x = r(10, 110), y = r.pick([r(-5, 25), r(85, 110)]), d = ['', '']; for (let q = 4, i = 1; q < 150; q += r(6, 12), i++) d[i % 4 ? 0 : 1] += `<circle cx="${x}" cy="${y}" r="${q}"/>`; return [a, b].map((c, i) => `<g fill="none" stroke="${c}" stroke-width="${i ? 3.5 : 2.4}">${d[i]}</g>`).join('') },
  // Wood grain: lines that change slowly from one random curve into another
  grain: (r, [, a]) => {
    const [p, q] = [0, 1].map(() => [0, 1, 2, 3].map(() => r(-22, 22))), d = ['', ''], gap = r(8, 10)
    for (let y = -20, i = 0; y < 140; y += gap, i++) { const [e, f, g, h] = p.map((v, k) => Math.round(y + v + (q[k] - v) * (y + 20) / 160)); d[i % 3 ? 0 : 1] += `M0 ${e}C40 ${f} 80 ${g} 120 ${h}` }
    return line(d[0], a, 1.5) + line(d[1], a, 3.2)
  },
  // Slanted dashes, up in one column and down in the next
  herringbone: (r, [, a, b]) => { const w = r(10, 18), t = r(3, 5), gap = t + r(3, 6); return [[a, 45], [b, -45]].map(([c, k], i) => line(steps(w / 2 + i * w, 120, w * 2, x => `M${x}-130V250`), c, w + .3, ` stroke-dasharray="${t} ${gap}" transform="skewY(${k})"`)).join('') },
  pictures: (r, [bg, a, b], { of }, id) => {
    const [d, w, cut] = pictures[r.pick(of)], s = r(21, 26), between = r(0, 2), at = (x, y) => `M${n(x * s)} ${n(y * s)}`
    const draw = d => w ? line(d, a, w, ' stroke-linecap="round" stroke-linejoin="round"') : fill(d, a)
    return tiled(s * 2, r(10, 14) / 10, r.pick([0, 0, -12, 12]), draw(at(.5, .5) + d + at(1.5, 1.5) + d) + (cut ? line(at(.5, .5) + cut + at(1.5, 1.5) + cut, bg, 1.5) : '') + (between ? line(at(1.5, .5) + 'h0' + at(.5, 1.5) + 'h0', b, between * 2 + 2, ' stroke-linecap="round"') : ''), id)
  },
}

const diagonal = [30, 45, -30, -45]
const sets = {
  general: [['stripes', {}], ['stripes', { angles: diagonal, wide: [5, 18] }], ['dots', {}], ['plaid', {}], ['tiles', { round: 1 }], ['tiles', {}], ['waves', { zig: 1, width: [4, 8] }]],
  birthday: [['stripes', { angles: diagonal, wide: [7, 16] }], ['dots', { size: [9, 18] }], ['checks', {}], ['waves', { width: [4, 7] }], ['confetti', {}], ['pictures', { of: ['balloon', 'candle', 'star'] }]],
  christmas: [['pictures', { of: ['tree', 'star'] }], ['pictures', { of: ['orange', 'bauble', 'flake'] }], ['plaid', {}], ['confetti', { dot: 1 }], ['stripes', { angles: diagonal, wide: [4, 13] }], ['waves', { zig: 1 }]],
  wedding: [['scallops', {}], ['stripes', { wide: [1, 6] }], ['lattice', {}], ['pictures', { of: ['rings', 'heart'] }], ['pictures', { of: ['sprig'] }], ['dots', { size: [5, 8] }]],
  anniversary: [['growth', {}], ['growth', {}], ['grain', {}], ['herringbone', {}], ['pictures', { of: ['target', 'heart'] }], ['scallops', {}]],
}
// `r` is chance from random() in wrap.js, and `colours` is [background, main, accent]. `id` has to be the only one on the page.
// An occasion we don't know gets the general papers.
export function paper(r, set, colours, id) {
  const [kind, how] = r.pick(sets[set] ?? sets.general)
  return `<rect width="120" height="120" fill="${colours[0]}"/>${kinds[kind](r, colours, how, id)}`
}
// A theme's own picture, moved, enlarged, mirrored and tilted a little. It's always big enough to cover the square, and always the right way up.
export function picturePaper(r, href) {
  const tilt = r.pick([0, 0, -7, 7]), size = r(120, 165) + Math.abs(tilt) * 2.4
  const spare = Math.floor((size - 120 - Math.abs(tilt) * 2.4) / 2), at = () => n(60 - size / 2 + r(-spare, spare)), x = at(), y = at()
  return `<image href="${href}" x="${x}" y="${y}" width="${n(size)}" height="${n(size)}" preserveAspectRatio="xMidYMid slice" transform="${r(0, 1) ? 'translate(120)scale(-1 1)' : ''}rotate(${tilt} 60 60)"/>`
}
