// Draws QR codes, so a link can be printed or scanned. It's done here, on the person's device, because a link opens a list:
// it must never be sent to a service that makes them. Bytes only, with the middle of the usual error correction levels (M),
// so a code still scans with about a seventh of it damaged. Checked against another program's codes in test/qr.test.mjs.
const CHECKS = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26] // check bytes in each block, for sizes 1 to 20
const BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16]
const allBytes = v => { const n = Math.floor(v / 7) + 2; return ((16 * v + 128) * v + 64 - (v > 1 ? (25 * n - 10) * n - 55 : 0) - (v > 6 ? 36 : 0)) >> 3 }
const room = v => allBytes(v) - CHECKS[v - 1] * BLOCKS[v - 1]

// Reed-Solomon: the arithmetic behind the check bytes
const times = (a, b) => { let z = 0; for (let i = 7; i >= 0; i--) z = (z << 1) ^ ((z >> 7) * 0x11d) ^ (((b >> i) & 1) * a); return z }
function checksFor(data, n) {
  const by = Array(n).fill(0), left = Array(n).fill(0)
  by[n - 1] = 1
  for (let i = 0, root = 1; i < n; i++, root = times(root, 2)) for (let j = 0; j < n; j++) by[j] = times(by[j], root) ^ (by[j + 1] ?? 0)
  for (const b of data) { const f = b ^ left.shift(); left.push(0); by.forEach((c, i) => { left[i] ^= times(c, f) }) }
  return left
}

// The bytes in the order they're drawn: dealt out over blocks, so a stain harms a little of each and not all of one
function bytesFor(text, v) {
  const data = [...new TextEncoder().encode(text)], long = v > 9, bits = [4, ...(long ? [data.length >> 12, (data.length >> 8) & 15] : []), (data.length >> 4) & 15, data.length & 15, ...data.flatMap(b => [b >> 4, b & 15]), 0] // four bits at a time
  const all = Array.from({ length: bits.length >> 1 }, (_, i) => (bits[2 * i] << 4) | bits[2 * i + 1])
  for (let fill = 0xec; all.length < room(v); fill ^= 0xec ^ 0x11) all.push(fill)
  const n = BLOCKS[v - 1], size = Math.floor(room(v) / n), short = n - room(v) % n
  let at = 0
  const blocks = Array.from({ length: n }, (_, i) => all.slice(at, at += size + (i >= short))), checks = blocks.map(b => checksFor(b, CHECKS[v - 1]))
  const deal = piles => Array.from({ length: Math.max(...piles.map(p => p.length)) }, (_, i) => piles.map(p => p[i]).filter(b => b !== undefined)).flat()
  return [...deal(blocks), ...deal(checks)]
}

const MASKS = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2]
// How hard a code would be to scan: long runs, solid squares, shapes that look like a corner, and too much of one colour
function trouble(rows) {
  const size = rows.length, lines = [...rows, ...rows.map((_, x) => rows.map(r => r[x]))].map(l => l.map(Number).join(''))
  let sum = 0
  for (const l of lines) {
    for (const [run] of l.matchAll(/0{5,}|1{5,}/g)) sum += run.length - 2
    sum += 40 * [...l.matchAll(/(?=00001011101|10111010000)/g)].length
  }
  for (let y = 1; y < size; y++) for (let x = 1; x < size; x++) if (rows[y][x] === rows[y - 1][x] && rows[y][x] === rows[y][x - 1] && rows[y][x] === rows[y - 1][x - 1]) sum += 3
  return sum + 10 * Math.floor(Math.abs(rows.flat().filter(Boolean).length / size ** 2 - .5) * 20)
}

// Rows of true (dark) and false. `mask` is for tests: any of the eight can be read, and without it the easiest to scan is used.
export function qr(text, mask) {
  const length = new TextEncoder().encode(text).length, v = CHECKS.findIndex((_, i) => room(i + 1) >= length + (i > 8 ? 3 : 2)) + 1
  if (!v) throw new Error('too long for a QR code')
  const size = 4 * v + 17, dark = Array.from({ length: size }, () => Array(size).fill(false)), fixed = dark.map(r => r.map(() => false))
  const set = (x, y, on) => { if (dark[y]?.[x] !== undefined) { dark[y][x] = !!on; fixed[y][x] = true } }
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0) }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) for (let y = -4; y < 5; y++) for (let x = -4; x < 5; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, d !== 2 && d !== 4) }
  const n = Math.floor(v / 7) + 2, step = Math.floor((v * 8 + n * 3 + 5) / (n * 4 - 4)) * 2, spots = v > 1 ? [6, ...Array.from({ length: n - 1 }, (_, i) => size - 7 - (n - 2 - i) * step)] : []
  for (const cx of spots) for (const cy of spots) {
    if ((cx === 6 && (cy === 6 || cy === size - 7)) || (cy === 6 && cx === size - 7)) continue // the corners are there already
    for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) set(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1)
  }
  if (v > 6) {
    let rest = v
    for (let i = 0; i < 12; i++) rest = (rest << 1) ^ ((rest >> 11) * 0x1f25)
    for (let i = 0; i < 18; i++) { const on = ((v << 12 | rest) >> i) & 1, a = size - 11 + i % 3, b = Math.floor(i / 3); set(a, b, on); set(b, a, on) }
  }
  const label = m => { // which mask was used, written twice
    let rest = m
    for (let i = 0; i < 10; i++) rest = (rest << 1) ^ ((rest >> 9) * 0x537)
    const bits = (m << 10 | rest) ^ 0x5412, on = i => (bits >> i) & 1
    for (let i = 0; i < 15; i++) {
      if (i < 8) { set(8, i < 6 ? i : i + 1, on(i)); set(size - 1 - i, 8, on(i)) } else { set(i === 8 ? 7 : 14 - i, 8, on(i)); set(8, size - 15 + i, on(i)) }
    }
    set(8, size - 8, true)
  }
  label(0) // keeps its place free
  const bytes = bytesFor(text, v)
  let i = 0
  for (let right = size - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right = 5
    for (let k = 0; k < size; k++) for (const x of [right, right - 1]) { const y = up ? size - 1 - k : k; if (!fixed[y][x]) { dark[y][x] = !!((bytes[i >> 3] >> (7 - (i & 7))) & 1); i++ } }
  }
  const masked = m => { label(m); return dark.map((r, y) => r.map((on, x) => fixed[y][x] ? on : on !== (MASKS[m](x, y) === 0))) }
  if (mask !== undefined) return masked(mask)
  return MASKS.map((_, m) => masked(m)).map(rows => [trouble(rows), rows]).reduce((a, b) => (b[0] < a[0] ? b : a))[1]
}

export const EDGE = 4 // the empty border scanners need
// Scanners need dark on white. So the code takes the first of the theme's colours that's dark enough, and is black if none is.
const light = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * r + .7152 * g + .0722 * b }
export const codeColour = style => ['accent', 'p1', 'head-bg', 'ink'].map(k => style[k]).find(c => /^#[0-9a-f]{6}$/i.test(c ?? '') && 1.05 / (light(c) + .05) >= 6.5) ?? '#000000'
export function qrDrawing(text, colour = '#000000') {
  const rows = qr(text), size = rows.length + 2 * EDGE
  const d = rows.map((r, y) => [...r.map(on => (on ? 1 : 0)).join('').matchAll(/1+/g)].map(m => `M${m.index + EDGE} ${y + EDGE}h${m[0].length}v1h-${m[0].length}z`).join('')).join('')
  return `<svg viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="${size}" height="${size}" fill="#fff"/><path fill="${colour}" d="${d}"/></svg>`
}
// The same as a picture file, with whole pixels so it stays sharp. With a `look`, it's in the theme's colours, with what it's for
// underneath. Without one, it's only the code, in black on white.
export function qrPicture(text, look) {
  const rows = qr(text), n = rows.length + 2 * EDGE, dot = Math.ceil(1000 / n), side = n * dot, pad = look ? 60 : 0, c = document.createElement('canvas'), g = c.getContext('2d'), colour = look ? codeColour(look.style) : '#000000'
  c.width = side + 2 * pad; c.height = side + 2 * pad + (look ? 190 : 0)
  if (look) {
    g.fillStyle = look.style['head-bg'] ?? '#dcebe8'; g.fillRect(0, 0, c.width, c.height)
    g.strokeStyle = colour; g.lineWidth = 12; g.strokeRect(6, 6, c.width - 12, c.height - 12)
  }
  g.fillStyle = '#fff'; g.fillRect(pad, pad, side, side); g.fillStyle = colour
  rows.forEach((r, y) => r.forEach((on, x) => { if (on) g.fillRect(pad + (x + EDGE) * dot, pad + (y + EDGE) * dot, dot, dot) }))
  if (look) {
    g.fillStyle = look.style['head-ink'] ?? '#16262b'; g.textAlign = 'center'
    look.lines.forEach((words, i) => { // long names get smaller, then lose their end
      let size = i ? 40 : 72
      const wide = () => { g.font = `${i ? 400 : 700} ${size}px ${look.font}`; return g.measureText(words).width > side }
      while (wide() && size > 30) size -= 2
      if (wide()) { const all = [...words]; while (all.length && wide()) { all.pop(); words = `${all.join('')}…` } }
      g.fillText(words, c.width / 2, side + pad + (i ? 170 : 105))
    })
  }
  return new Promise((yes, no) => c.toBlob(b => (b ? yes(b) : no(new Error('no picture'))), 'image/png'))
}
