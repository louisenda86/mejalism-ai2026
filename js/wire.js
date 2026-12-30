// Line work for the hologram objects: boxes, stepped bases, the deco monitor and the heart.
export class Wire {
  constructor() { this.p = []; this.glow = []; this.nodes = [] }
  line(a, b, g = 1) { this.p.push(...a, ...b); this.glow.push(g, g); return this }
  // A closed loop, given as a function of 0 to 1.
  loop(f, n, g = 1) { let last = f(0); for (let i = 1; i <= n; i++) { const q = f(i / n); this.line(last, q, g); last = q } return this }
  // A box with a grid on the faces you can see. nx, ny: how many cells.
  box(cx, cy, cz, w, h, d, nx, ny, { edge = 1.5, fill = .42 } = {}) {
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2, z0 = cz - d / 2, z1 = cz + d / 2, nz = Math.max(1, Math.round(d / w * nx))
    for (let i = 0; i <= nx; i++) { const x = x0 + w * i / nx, g = i === 0 || i === nx ? edge : fill; this.line([x, y0, z1], [x, y1, z1], g).line([x, y1, z0], [x, y1, z1], g * .6).line([x, y0, z0], [x, y0, z1], g * .4) }
    for (let i = 0; i <= ny; i++) { const y = y0 + h * i / ny, g = i === 0 || i === ny ? edge : fill; this.line([x0, y, z1], [x1, y, z1], g).line([x0, y, z0], [x0, y, z1], g * .5).line([x1, y, z0], [x1, y, z1], g * .5) }
    for (let i = 1; i < nz; i++) { const z = z0 + d * i / nz; this.line([x0, y1, z], [x1, y1, z], fill * .7) }
    for (const x of [x0, x1]) for (const y of [y0, y1]) this.nodes.push(x, y, z1); return this
  }
}
// A rounded rectangle, 0 to 1 once round. bow: how far the sides swell, like picture tube glass.
export const rounded = (w, h, r, bow = 0) => { const s = [w - 2 * r, Math.PI * r / 2, h - 2 * r, Math.PI * r / 2, w - 2 * r, Math.PI * r / 2, h - 2 * r, Math.PI * r / 2], total = s.reduce((a, b) => a + b)
  return t => { let d = (t % 1) * total, i = 0; while (i < 7 && d > s[i]) d -= s[i++]; const X = w / 2, Y = h / 2, a = d / r; let p
    if (i === 0) p = [-X + r + d, Y]; else if (i === 1) p = [X - r + Math.sin(a) * r, Y - r + Math.cos(a) * r]; else if (i === 2) p = [X, Y - r - d]; else if (i === 3) p = [X - r + Math.cos(a) * r, -Y + r - Math.sin(a) * r]; else if (i === 4) p = [X - r - d, -Y]; else if (i === 5) p = [-X + r - Math.sin(a) * r, -Y + r - Math.cos(a) * r]; else if (i === 6) p = [-X, -Y + r + d]; else p = [-X + r - Math.cos(a) * r, Y - r + Math.sin(a) * r]
    return [p[0] * (1 + bow * (1 - (p[1] / Y) ** 2)), p[1] * (1 + bow * (1 - (p[0] / X) ** 2))] } }
// The monitor: a swept frame, side panels and steps that hang under it.
export function monitorWire(w, h) {
  const m = new Wire(), rim = 7, frame = [[0, .02], [.05, .16], [.13, .22], [.24, .22], [.32, .14], [.34, 0], [.34, -.22]]
  frame.forEach(([o, z], k) => { const f = rounded(w + o * 2, h + o * 2, .16 + o * .8, .012); m.loop(t => [...f(t), z], 150, k === 0 || k === rim - 2 ? 1.7 : .55) })
  for (let i = 0; i < 116; i++) { const t = i / 116; for (let k = 0; k < rim - 1; k++) { const a = rounded(w + frame[k][0] * 2, h + frame[k][0] * 2, .16 + frame[k][0] * .8, .012)(t), b = rounded(w + frame[k + 1][0] * 2, h + frame[k + 1][0] * 2, .16 + frame[k + 1][0] * .8, .012)(t); m.line([...a, frame[k][1]], [...b, frame[k + 1][1]], i % 4 ? .34 : .7) } }
  for (const s of [-1, 1]) { m.box(s * (w / 2 + .47), 0, -.10, .26, h * .98, .24, 5, 34); m.box(s * (w / 2 + .64), 0, -.16, .08, h * .66, .2, 2, 22) }
  let y = -h / 2 - .34; for (const [ww, hh] of [[w * .80, .07], [w * .60, .07], [w * .40, .08], [w * .22, .08]]) { m.box(0, y - hh / 2, -.05, ww, hh, .3, Math.round(ww * 17), 2); y -= hh }
  m.box(0, h / 2 + .38, -.05, w * .3, .07, .22, 14, 1); m.foot = y; return m
}
export function pedestalWire() { const m = new Wire(); let y = 0; for (const [w, h] of [[3.1, .15], [2.6, .13], [2.25, .12], [1.5, .17], [.82, .16]]) { m.box(0, y + h / 2, 0, w, h, w * .36, Math.round(w * 15), 3); y += h } m.top = y; return m }
// The puffed heart: rows and columns laid over an implicit surface.
export function heartWire(size) {
  const f = (x, y, z) => { const a = x * x + 2.25 * z * z + y * y - 1; return a * a * a - x * x * y * y * y - .1125 * z * z * y * y * y }, P = [], N = [], G = [], edge = []
  const depth = (x, y) => { if (f(x, y, 0) > 0) return null; let a = 0, b = 1; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (f(x, y, m) < 0) a = m; else b = m } return a }
  const nor = (x, y, z) => { const e = 1e-3, n = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], l = Math.hypot(...n) || 1; return n.map(v => v / l) }
  const run = (point, from, to, n, g) => { let last = null; for (let i = 0; i <= n; i++) { const [x, y] = point(from + (to - from) * i / n), z = depth(x, y); if (z === null) { last = null; continue } if (last) for (const s of [1, -1]) { P.push(last[0] * size, last[1] * size, last[2] * size * s, x * size, y * size, z * size * s); const n0 = nor(last[0], last[1], last[2]), n1 = nor(x, y, z); N.push(n0[0], n0[1], n0[2] * s, n1[0], n1[1], n1[2] * s); G.push(g, g) } last = [x, y, z] } }
  for (let i = -21; i <= 21; i++) run(t => [i / 21 * 1.14, t], -1.02, 1.26, 150, i % 3 ? .75 : 1.1); for (let i = -20; i <= 24; i++) run(t => [t, i / 20 * 1.0], -1.16, 1.16, 150, i % 3 ? .75 : 1.1)
  for (let i = 0; i < 260; i++) { const a = i / 260 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); let lo = 0, hi = 1.8; for (let k = 0; k < 26; k++) { const m = (lo + hi) / 2; if (f(c * m, s * m + .15, 0) < 0) lo = m; else hi = m } edge.push(c * lo * size, (s * lo + .15) * size, 0) }
  return { P, N, G, edge }
}
