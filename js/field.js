// Behind the text: loose blue weights that move out of your way, and the red line, which you can pluck.
const c = document.querySelector('#field'), g = c.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches
{ const n = document.createElement('canvas'), s = n.width = n.height = 180, x = n.getContext('2d'), d = x.createImageData(s, s); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = Math.random() ** 2 * 255 } x.putImageData(d, 0, 0); document.documentElement.style.setProperty('--grain', `url(${n.toDataURL()})`) }
let W = 0, H = 0, ratio = 1, px = -999, py = -999, lastX = -999
const specks = Array.from({ length: 150 }, () => ({ x: Math.random(), y: Math.random(), z: .15 + Math.random() ** 2 * .85, a: Math.random() * 6.28, dx: 0, dy: 0, red: Math.random() < .05 })), plucks = []
function size() { ratio = Math.min(1.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; c.width = W * ratio; c.height = H * ratio; if (calm) draw(0) }
const dot = (x, y, r, a) => { g.globalAlpha = a; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
// How far the string is off its rest line at height y.
const bend = (y, t) => { let o = 0; for (const p of plucks) { const age = t - p.t; o += p.a * Math.exp(-age * 2.4) * Math.cos(age * 27) * Math.exp(-(((y - p.y + scrollY) / 90) ** 2)) } return o }
function draw(ms) {
  const t = ms / 1000; g.setTransform(ratio, 0, 0, ratio, 0, 0); g.clearRect(0, 0, W, H)
  for (const s of specks) { const y = ((s.y * H * 1.2 - scrollY * s.z * .35 + t * 3 * s.z) % (H * 1.2) + H * 1.2) % (H * 1.2) - H * .1, x = s.x * W + Math.sin(t * .3 + s.a) * 14 * s.z, ex = x - px, ey = y - py, d = Math.hypot(ex, ey) || 1, f = Math.exp(-((d / 110) ** 2)) * 70; s.dx += (ex / d * f - s.dx) * .09; s.dy += (ey / d * f - s.dy) * .09; g.fillStyle = s.red ? '#ff3b36' : '#6f90ff'; dot(x + s.dx, y + s.dy, .6 + s.z * 1.1, .18 + .5 * s.z * (.6 + .4 * Math.sin(t * 1.3 + s.a))) }
  const light = (s, len) => { let a = 0; const u = (s - t * 330) / 620; const k = u - Math.floor(u); a = Math.exp(-(((1 - k) * 9) ** 2)) + Math.exp(-((k * 26) ** 2)); return calm ? 0 : Math.min(1, a) }
  g.fillStyle = '#ff2b2b'
  for (const e of document.querySelectorAll('.axis')) { const r = e.getBoundingClientRect(); if (!r.height || r.bottom < 0 || r.top > H) continue; const from = Math.max(0, Math.floor(-r.top / 10)), to = Math.min(r.height, H - r.top) / 10; for (let i = from; i < to; i++) { const y = r.top + i * 10, l = light(i * 10 + (e.offsetParent?.offsetTop || 0), 0); dot(r.left + bend(y, t), y, 1.5 + l * 1.9, .62 + l * .38) } }
  // Where the road divides.
  for (const e of document.querySelectorAll('[data-fork]')) { const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > H || W <= 860) continue
    for (const s of [-1, 1]) { g.fillStyle = s < 0 ? '#5b82ff' : '#ff2b2b'; const x0 = r.left + r.width / 2, x1 = r.left + r.width * (s < 0 ? .22 : .78), h = r.height - 14, n = 52; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u, X = v ** 3 * x0 + 3 * v * v * u * x0 + 3 * v * u * u * x1 + u ** 3 * x1, Y = r.top + (3 * v * v * u * .62 + 3 * v * u * u * .30 + u ** 3) * h, l = light(i * 10, 0); dot(X, Y, 1.6 + l * 1.9, .75 + l * .25) } } }
  g.globalAlpha = 1; while (plucks.length && t - plucks[0].t > 2.5) plucks.shift()
}
const loop = ms => { if (!document.hidden) draw(ms); requestAnimationFrame(loop) }
addEventListener('resize', size); size(); if (calm) addEventListener('scroll', () => draw(0), { passive: true }); else requestAnimationFrame(loop)
addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return; px = e.clientX; py = e.clientY
  for (const a of document.querySelectorAll('.axis')) { const r = a.getBoundingClientRect(); if (py > r.top && py < r.bottom && lastX > -99 && (lastX - r.left) * (px - r.left) < 0 && !calm && !e.target.closest?.('.stage, #bar')) { if (plucks.length > 5) plucks.shift(); plucks.push({ y: py + scrollY, t: performance.now() / 1000, a: Math.sign(px - lastX) * Math.min(26, 9 + Math.abs(px - lastX) * .5) }); dispatchEvent(new CustomEvent('pluck', { detail: py / H })) } }
  lastX = px
}, { passive: true })
document.documentElement.addEventListener('pointerleave', () => { px = py = lastX = -999 })
