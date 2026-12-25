// All the artwork, drawn in code. Nothing in here ever contains text from a list.
/* ---------- Wrapping papers: 120 x 120 art coloured only by --p1..--p6 ---------- */
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const v = n => `var(--p${n})`
const bg = c => `<rect width="120" height="120" fill="${v(c)}"/>`
const grid = (sx, sy, f, off = 0) => range(Math.ceil(120 / sy) + 1, r => range(Math.ceil(120 / sx) + 1, c => f(c * sx + (r % 2 ? off : 0), r * sy)))
const star8 = (x, y, r, a, b) => range(8, i => {
  const p = (ang, rad) => `${(x + Math.sin(ang) * rad).toFixed(1)} ${(y - Math.cos(ang) * rad).toFixed(1)}`
  const t = i * Math.PI / 4, h = Math.PI / 8
  return `<path d="M${x} ${y}L${p(t - h, r * .45)}L${p(t, r)}Z" fill="${a}"/><path d="M${x} ${y}L${p(t + h, r * .45)}L${p(t, r)}Z" fill="${b}"/>`
})
const papers = {
  general: [
    bg(1) + `<path d="M0 0H120L0 120Z" fill="${v(5)}" opacity=".16"/>`,
    bg(2) + range(11, i => `<rect x="${i * 12 + 3}" width="2.5" height="120" fill="${v(5)}"/>`),
    bg(3) + grid(15, 13, (x, y) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${v(5)}"/>`, 7.5),
    bg(4) + range(6, i => `<path d="M${i * 40 - 80} 120L${i * 40 + 40} 0h20L${i * 40 - 60} 120Z" fill="${v(5)}" opacity=".3"/>`)],
  birthday: [
    bg(2) + range(9, i => `<path d="M${i * 30 - 120} 120L${i * 30} 0h15L${i * 30 - 105} 120Z" fill="${v(1)}"/>`),
    bg(3) + grid(30, 24, (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="${v(4)}"/>`, 15),
    bg(5) + grid(32, 16, (x, y) => `<rect x="${x}" y="${y}" width="16" height="16" fill="${v(6)}"/>`, 16),
    bg(4) + grid(40, 22, (x, y) => `<path d="M${x - 12} ${y + 8}q6-12 12 0t12 0" fill="none" stroke="${v(1)}" stroke-width="5" stroke-linecap="round"/>`, 20)],
  christmas: [
    bg(1) + grid(28, 26, (x, y) => `<path d="M${x} ${y - 10}l7 9h-4l6 8h-18l6-8h-4Z" fill="${v(5)}"/>`, 14),
    bg(2) + grid(34, 28, (x, y) => star8(x, y, 10, v(6), v(6)), 17),
    bg(3) + range(6, i => `<rect x="${i * 24 + 4}" width="9" height="120" fill="${v(2)}" opacity=".62"/><rect y="${i * 24 + 4}" width="120" height="9" fill="${v(2)}" opacity=".62"/>`),
    bg(4) + grid(20, 17, (x, y) => `<path d="M${x - 3} ${y}h6M${x} ${y - 3}v6" stroke="${v(5)}" stroke-width="2" stroke-linecap="round"/>`, 10)],
  wedding: [
    bg(1) + grid(24, 12, (x, y) => `<circle cx="${x}" cy="${y + 12}" r="12" fill="${v(1)}" stroke="${v(3)}" stroke-width="1.5"/><circle cx="${x}" cy="${y + 12}" r="6" fill="none" stroke="${v(3)}" stroke-width="1.2"/>`, 12),
    bg(4) + range(16, i => `<rect x="${i * 8}" width="${i % 3 ? 1.2 : 3.5}" height="120" fill="${v(5)}"/>`),
    bg(2) + grid(30, 22, (x, y) => `<g fill="none" stroke="${v(4)}" stroke-width="2"><circle cx="${x - 4}" cy="${y}" r="6.5"/><circle cx="${x + 4}" cy="${y}" r="6.5"/></g>`, 15),
    bg(3) + range(15, i => `<path d="M${i * 20 - 120} 120L${i * 20} 0M${i * 20 - 120} 0L${i * 20} 120" stroke="${v(1)}" stroke-width="1.2"/>`) + grid(20, 20, (x, y) => `<circle cx="${x + 10}" cy="${y}" r="2.6" fill="${v(2)}"/>`)],
  anniversary: [
    bg(1) + range(13, i => `<circle cx="96" cy="100" r="${i * 9 + 4}" fill="none" stroke="${v(i % 4 === 3 ? 2 : 5)}" stroke-width="2.4"/>`),
    bg(3) + range(17, i => `<path d="M0 ${i * 8 - 6}C30 ${i * 8 - 14} 44 ${i * 8 + 10} 70 ${i * 8}S104 ${i * 8 - 8} 120 ${i * 8 + 2}" fill="none" stroke="${v(5)}" stroke-width="${i % 3 ? 1.3 : 3}"/>`),
    bg(4) + range(10, c => range(14, r => `<path d="M${c * 14} ${r * 10 + (c % 2 ? -14 : 0)}l14 ${c % 2 ? 14 : -14}" stroke="${v(c % 2 ? 5 : 2)}" stroke-width="3.4"/>`)),
    bg(2) + grid(34, 29, (x, y) => [3, 8, 13].map(r => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${v(1)}" stroke-width="2"/>`).join(''), 17)],
}
const orange = (x, y, r) => `<g transform="translate(${x} ${y}) scale(${r / 30})"><circle r="30" fill="#d96f18"/><circle r="26.5" fill="#ffdca6"/>${range(9, i => `<path transform="rotate(${i * 40})" d="M0-6L6.4-21Q0-25-6.4-21Z" fill="#f59a35" stroke="#f59a35" stroke-width="2.5" stroke-linejoin="round"/>`)}</g>`
const sprig = (len, col = 'var(--ribbon-2)') => `<g fill="none" stroke="${col}" stroke-linecap="round" stroke-width="2.6"><path d="M0 0V${len}"/>${range(Math.floor(len / 6), i => `<path d="M0 ${i * 6 + 2}l${-13 + i * .5} 9M0 ${i * 6 + 2}l${13 - i * .5} 9"/>`)}</g>`
const bows = {
  general: `<path d="M0 0C-5-17-29-20-27-6-26 5-9 3 0 0 9 3 26 5 27-6 29-20 5-17 0 0Z" fill="var(--ribbon)"/><rect x="-5" y="-5" width="10" height="9" rx="2" fill="var(--ribbon)" stroke="var(--stage)" stroke-width="1.5"/>`,
  birthday: `<g fill="none" stroke="var(--ribbon)" stroke-width="4" stroke-linecap="round"><path d="M0 0C-6-18-28-18-27-6c1 9 14 7 11-1"/><path d="M0 0C6-18 28-18 27-6c-1 9-14 7-11-1"/><path d="M0 0C-9-10-10-24 0-23s8 13 0 23"/></g>`,
  christmas: `<g transform="rotate(-62)">${sprig(27)}</g><g transform="rotate(62)">${sprig(27)}</g>${orange(0, 0, 13)}`,
  wedding: `<g fill="none" stroke-width="5"><path d="M0 0C-8-18-30-16-26-4-22 5-8 2 0 0-6 12-10 18-16 30" stroke="var(--ribbon)"/><path d="M0 0C8-18 30-16 26-4 22 5 8 2 0 0 6 12 10 18 16 30" stroke="var(--ribbon-2)"/></g>`,
  anniversary: `<circle r="15" fill="var(--ribbon)"/><g fill="none" stroke="var(--ribbon-2)" stroke-width="1.8"><circle r="11"/><circle r="7.2"/><circle r="3.4"/></g>`,
}
export const sprite = Object.entries(papers).map(([t, list]) =>
  list.map((art, i) => `<symbol id="${t}-${i}" viewBox="0 0 120 120">${art}</symbol>`).join('')).join('')

/* ---------- A wrapped parcel. tie: 0 loose, 1 one band, 2 tied with a bow ---------- */
const shapes = [[20, 34, 80, 76], [6, 58, 108, 52], [33, 24, 54, 86]]
// `art` is one of our own sets by name, or { paper, bow, cross } from a theme with its own pictures (see themes.js).
export function parcel(art, shape, tie = 0, paper = 0) {
  const { paper: wrap, bow, cross } = typeof art === 'object' ? { ...art, bow: art.bow || bows.general } : { paper: `<use href="#${art}-${paper}" width="120" height="120"/>`, bow: bows[art], cross: art === 'christmas' || art === 'anniversary' }
  const [x, y, w, h] = shapes[shape], cx = x + w / 2, cy = y + h * .45
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="${x - 3}" y="107" width="${w + 6}" height="6" rx="3" fill="#000" opacity=".16"/>
    <svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">${wrap}<rect x="${x + w - 9}" y="${y}" width="9" height="${h}" opacity=".16"/></svg>
    ${tie ? `<rect x="${cx}" y="${y}" height="${h}" class="band-v"/>` : ''}
    ${tie > 1 ? `<rect x="${x}" y="${cy}" width="${w}" class="band-h"/><g transform="translate(${cx} ${cross ? cy : y})">${bow}</g>` : ''}</svg>`
}

/* ---------- Header art ---------- */
function candles(n) {
  const kinds = [
    ['#f0452f', '#fff', 'diag'], ['#2b3fd6', '#ffb1cb', 'dots'], ['#fff', '#f0452f', 'bands'], ['#5cc79a', '#1b2260', 'diag'], ['#ffb1cb', '#f0452f', 'dots'], ['#2b3fd6', '#fff', 'bands'], ['#fff', '#2b3fd6', 'diag']]
  const heights = [126, 158, 112, 172, 138, 164, 120], gap = 420 / n
  return `<svg class="art" viewBox="0 0 420 250" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${range(n, i => {
    const [a, b, k] = kinds[i % 7], h = heights[i % 7], w = 34, x = gap * i + (gap - w) / 2, y = 250 - h
    const deco = k === 'diag' ? range(12, j => `<path d="M0 ${j * 26 - 6}l${w}-22v11l-${w} 22Z" fill="${b}"/>`)
      : k === 'bands' ? range(9, j => `<rect y="${j * 24 + 8}" width="${w}" height="10" fill="${b}"/>`)
      : range(12, j => `<circle cx="${j % 2 ? 9 : 25}" cy="${j * 15 + 10}" r="4.6" fill="${b}"/>`)
    return `<path d="M${x + w / 2} ${y}v-14" stroke="#1b2260" stroke-width="3.5" stroke-linecap="round"/><path class="flame" d="M${x + w / 2} ${y - 50}c10 14 13 20 13 27a13 13 0 0 1-26 0c0-7 6-13 13-27Z" fill="#f0452f"/><path d="M${x + w / 2} ${y - 31}c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 3-6 6-12Z" fill="#fff"/><svg x="${x}" y="${y}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${a}"/>${deco}</svg>`
  })}</svg>`
}
function garland() {
  // swags of string; phones see the middle one, wide screens see them all
  const swag = (x0, x1, t) => [x0 + (x1 - x0) * t, 14 + 4 * 74 * t * (1 - t)]
  const hang = []
  for (const [a, b] of [[-1100, -700], [-700, -100], [-100, 300], [300, 900], [900, 1300], [1300, 1900], [1900, 2300]]) {
    const seq = b - a > 500
      ? [[.1, 'fir'], [.21, 'star'], [.33, 'orange'], [.42, 'fir'], [.5, 'big'], [.58, 'fir'], [.67, 'orange'], [.79, 'star'], [.9, 'fir']]
      : [[.3, 'orange'], [.45, 'fir'], [.6, 'star'], [.76, 'fir'], [.9, 'orange']]
    seq.forEach(([t, k]) => hang.push([...swag(a, b, t), k]))
  }
  const draw = ([x, y, k]) => {
    x = Math.round(x); y = Math.round(y)
    const string = `<path d="M${x} ${y}v16" stroke="#c69a68" stroke-width="2"/>`
    if (k === 'orange') return string + orange(x, y + 40, 27)
    if (k === 'big') return string + orange(x, y + 52, 38)
    if (k === 'star') return string + star8(x, y + 46, 32, '#fbf1da', '#d9654f')
    return `<g transform="translate(${x} ${y}) rotate(14)">${sprig(52, '#6fa88c')}</g><g transform="translate(${x} ${y}) rotate(-16)">${sprig(44, '#8fc1a6')}</g>`
  }
  return `<svg class="art" viewBox="0 0 1200 190" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M-1100 14Q-900 162-700 14Q-400 162-100 14Q100 162 300 14Q600 162 900 14Q1100 162 1300 14Q1600 162 1900 14Q2100 162 2300 14" fill="none" stroke="#c69a68" stroke-width="3"/>${hang.map(draw).join('')}</svg>`
}
function knot() {
  const A = 'M-1400 50C-900 50-160 80-10 50C140 20 270 128 440 94C510 80 590 30 680 30C745 30 776 66 776 110C776 154 745 190 680 190C590 190 510 140 440 126C270 92 140 200-10 170C-160 140-900 170-1400 170'
  const strand = (col, flip) => `<g ${flip ? 'transform="translate(1200) scale(-1 1)"' : ''} fill="none" stroke-linejoin="round"><path d="${A}" stroke="var(--head-bg)" stroke-width="19"/><path d="${A}" stroke="var(--${col})" stroke-width="12"/><path d="${A}" stroke="#fff" stroke-width="1.4" opacity=".7"/></g>`
  const patch = (x, y, w, h, s) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">${s}</svg>`
  const a = strand('ribbon', false), b = strand('ribbon-2', true)
  return `<svg class="art" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${b}${a}${patch(562, 16, 76, 60, b)}${patch(405, 111, 50, 44, b)}${patch(745, 66, 50, 44, b)}</svg>`
}
function rings(years) {
  let r = 5, out = ''
  for (let i = 1; i <= years; i++) {
    r += 4.6 + 2.6 * Math.abs(Math.sin(i * 1.7)) + (i % 7 === 0 ? 2.5 : 0)
    const pts = Array.from({ length: 48 }, (_, k) => {
      const t = k / 48 * Math.PI * 2
      const q = r * (1 + .035 * Math.sin(t * 2 + .6) + .022 * Math.sin(t * 3 + i * .05) + .008 * Math.sin(t * 7 + i * .3))
      return [250 + Math.cos(t) * q, 250 + Math.sin(t) * q]
    })
    const mid = (p, q) => `${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`
    const d = 'M' + mid(pts[47], pts[0]) + pts.map((p, k) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mid(p, pts[(k + 1) % 48])}`).join('')
    out += `<path d="${d}Z" stroke="${i % 10 ? '#b8475d' : '#f2a878'}" stroke-width="${i % 10 ? (i % 3 ? 1.5 : 2.4) : 3.6}"/>`
  }
  return `<svg class="art" viewBox="-20 -20 540 540" aria-hidden="true"><g fill="none">${out}</g><circle cx="250" cy="250" r="4" fill="#f2a878"/></svg>`
}
const clamp = (n, lo, hi, otherwise) => n >= lo && n <= hi ? n : otherwise
// Small pictures for the look picker. All sit on the same pale disc, so none stands out more than the others.
const icon = art => `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#eaf0f1"/>${art}</svg>`
const icons = {
  general: icon('<rect x="17" y="31" width="30" height="19" rx="1.5" fill="#0b6154"/><rect x="14" y="24" width="36" height="9" rx="1.5" fill="#0d7565"/><path d="M29 24h6v26h-6z" fill="#e4ab35"/><path d="M32 24c-3-10-15-12-14-5 1 5 9 5 14 5 5 0 13 0 14-5 1-7-11-5-14 5Z" fill="none" stroke="#e4ab35" stroke-width="3.4" stroke-linejoin="round"/>'),
  birthday: icon('<path d="M22 21v10M32 21v10M42 21v10" stroke="#2b3fd6" stroke-width="3.6"/><path d="M22 11c3 4 3 7 0 8-3-1-3-4 0-8ZM32 11c3 4 3 7 0 8-3-1-3-4 0-8ZM42 11c3 4 3 7 0 8-3-1-3-4 0-8Z" fill="#f0452f"/><path d="M15 33a4 4 0 0 1 4-4h26a4 4 0 0 1 4 4v17H15Z" fill="#f58fb2"/><path d="M15 33a4 4 0 0 1 4-4h26a4 4 0 0 1 4 4v4c-3 5-6 5-8.500 0-3 5-6 5-8.500 0-3 5-6 5-8.500 0-3 5-6 5-8.500 0Z" fill="#fff"/><path d="M11 50h42" stroke="#1b2260" stroke-width="3.4" stroke-linecap="round"/>'),
  christmas: icon('<path d="M29 45h6v8h-6z" fill="#8a5a33"/><path d="M32 13l10 13h-5l8 10h-5l8 10H16l8-10h-5l8-10h-5Z" fill="#1f6b50"/><path d="M32 7l1.800 4 4.200.400-3.200 2.800 1 4.200L32 16.200l-3.800 2.200 1-4.200L26 11.400l4.200-.4Z" fill="#e4ab35"/><circle cx="29" cy="29" r="2.300" fill="#ee8a2c"/><circle cx="37" cy="35" r="2.300" fill="#d9483b"/><circle cx="27" cy="41" r="2.300" fill="#d9483b"/><circle cx="37.500" cy="43" r="2.300" fill="#ee8a2c"/>'),
  wedding: icon('<g fill="none" stroke-width="4.200"><circle cx="25" cy="37" r="12" stroke="#c98a1b"/><circle cx="39" cy="37" r="12" stroke="#2f5486"/><path d="M32 27.250A12 12 0 0 1 36.800 34.900" stroke="#c98a1b"/></g><path d="M39 23l-5-6 2.500-3.500h5L44 17Z" fill="#6f9bd6"/>'),
  anniversary: icon('<path d="M32 51C20 42 13 35 13 26.500 13 20 18 16 23 16c4 0 7 2 9 5.500C34 18 37 16 41 16c5 0 10 4 10 10.500C51 35 44 42 32 51Z" fill="#a3243f"/><path d="M21 27c0-3 1.500-4.500 4-5" fill="none" stroke="#f2b48c" stroke-width="3" stroke-linecap="round"/>'),
}
// The sets of artwork drawn here, by name. Themes pick one, or bring their own pictures.
export const drawn = {
  general: { icon: icons.general, artLast: true, header: () => `<div class="art">${parcel('general', 2, 0, 3)}${parcel('general', 1, 2, 1)}${parcel('general', 0, 0, 0)}${parcel('general', 2, 2, 2)}</div>` },
  birthday: { icon: icons.birthday, artLast: true, header: n => candles(clamp(n, 1, 12, 7)) },
  christmas: { icon: icons.christmas, header: garland },
  wedding: { icon: icons.wedding, header: knot },
  anniversary: { icon: icons.anniversary, header: n => rings(clamp(n, 1, 75, 25)) },
}
