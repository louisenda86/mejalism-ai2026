// Section two. Two hands pull the lattice of a model apart. Its threads let go, and the weights drift out through the tunnel.
import * as THREE from '../vendor/three.module.js'
import { shared, smooth, seeded } from './shared.js'
import { people } from './people.js'
import { ink, dots, wires, lamps } from './ink.js'
import { Wire } from './wire.js'
import { AHEAD } from './facts.js'
import { word } from './sigil.js'

const api_amount = { value: .5 }, NX = 38, NY = 26, REST = .118, V3 = THREE.Vector3
export async function build() {
  const kit = await people(), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(27, 16 / 9, .5, 80), rnd = seeded(9)
  // ---- the hands: one baked hand, and its mirror image
  const geo = kit.mesh('hand.p', 'hand.n', 'hand.i'), mat = ink({ deep: '#070302', shade: '#30120b', mid: '#74321f', light: '#b0603e', hot: '#ffdcb4', gloss: .55, mask: 'vec3 m = mix(vec3(1.), vec3(1.10, .80, .72), smoothstep(-.5, .1, vL.x));' }), cloth = ink({ deep: '#15131f', shade: '#2b2840', mid: '#6d6488', light: '#c2b8de', gloss: .06, mask: 'vec3 m = mix(vec3(1.05, .98, .92), vec3(.34, .33, .42), step(vL.x, -2.12)); m *= 1. - .6 * smoothstep(.03, .0, abs(vL.x + 2.12)); if (!gl_FrontFacing) m *= .10;', side: THREE.DoubleSide })
  const sleeve = new THREE.BufferGeometry(); { const P = [], N = [], I = [], n = 40, m = 26; for (let i = 0; i <= m; i++) { const u = i / m, x = -(1.78 + u * 3.9), r = .43 + u * .42 + .022 * Math.sin(u * 46) + (i === 0 ? -.07 : 0); for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2, w = 1 + .05 * Math.sin(a * 3 + u * 13) + .03 * Math.sin(a * 5 - u * 21); P.push(x, -.26 + Math.cos(a) * r * w, -.76 + Math.sin(a) * r * w); N.push(.1 * Math.cos(u * 46), Math.cos(a), Math.sin(a)); if (i && k) { const q = i * (n + 1) + k; I.push(q, q - n - 1, q - 1, q - 1, q - n - 1, q - n - 2) } } } sleeve.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); sleeve.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); sleeve.setIndex(I) }
  const hand = side => { const arm = new THREE.Group(), flip = new THREE.Group(); arm.add(new THREE.Mesh(geo, mat), new THREE.Mesh(sleeve, cloth)); arm.scale.setScalar(1.18); flip.scale.x = side; flip.add(arm); scene.add(flip); return { flip, arm, side } }, right = hand(1), left = hand(-1), basis = new THREE.Matrix4(), bx = new V3(), by = new V3(), bz = new V3()
  // Aim a hand: x runs from the elbow to the fingers, z is where the palm looks.
  const aim = (h, at, down, roll) => { bx.set(-.80, -down, -.16).normalize(); bz.set(-.10 + roll, -.42, -.90); bz.addScaledVector(bx, -bz.dot(bx)).normalize().applyAxisAngle(bx, -.98); by.crossVectors(bz, bx); h.arm.quaternion.setFromRotationMatrix(basis.makeBasis(bx, by, bz)); h.flip.position.copy(at) }

  // ---- the lattice: a cloth of weights, solved each step
  const n = NX * NY, pos = new Float32Array(n * 3), old = new Float32Array(n * 3), free = new Float32Array(n), torn = new Float32Array(n), fall = new Float32Array(n), ramp = new Float32Array(n).fill(1), jitter = new Float32Array(n).map(() => rnd()), id = (x, y) => y * NX + x
  const pinL = [], pinR = []; for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) { pinL.push(id(x, y)); pinR.push(id(NX - 1 - x, y)) }
  const L = new V3(), R = new V3()
  function lay() { for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = id(x, y) * 3, u = x / (NX - 1), v = y / (NY - 1); pos[i] = old[i] = (u - .5) * 3.6; pos[i + 1] = old[i + 1] = 1.0 - Math.sin(u * Math.PI) * .35 - v * 2.7; pos[i + 2] = old[i + 2] = Math.sin(u * 9) * .12 * v } }
  const links = []; for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { if (x < NX - 1) links.push(id(x, y), id(x + 1, y), REST * .86); if (y < NY - 1) links.push(id(x, y), id(x, y + 1), REST) }
  const sizes = new Float32Array(n), lineP = new Float32Array(links.length / 3 * 6), lineG = new Float32Array(links.length / 3 * 2)
  const knots = dots(pos, { size: 5.2, sizes, tint: '#4a74ff', core: '#ffffff', gain: 1.5, twinkle: .22, stirred: 0 }); knots.geometry.attributes.scale = new THREE.BufferAttribute(sizes, 1); scene.add(knots)
  const net = wires(lineP, { gain: .85, tint: '#4a74ff', stirred: 0 }); net.geometry.attributes.position = new THREE.BufferAttribute(lineP, 3); net.geometry.attributes.glow = new THREE.BufferAttribute(lineG, 1); scene.add(net)
  const mouse = new V3(9, 9, 9), was = new V3(9, 9, 9), push = new V3()
  function step(dt, t, k) {
    const h = Math.min(dt, 1 / 40), drag = .985, sway = Math.sin(t * Math.PI * 2 / 7.5) * .5, wind = shared.wind.value
    push.copy(mouse).sub(was).multiplyScalar(.45); was.copy(mouse)
    for (let i = 0; i < n; i++) { const j = i * 3; if (free[i] === 2) continue; const f = free[i], px = pos[j], py = pos[j + 1], pz = pos[j + 2]; let ax = wind * 2.2 + sway * .3, ay = -2.2 * (1 - f) - .35 * f, az = .6 * Math.sin(px * 2.1 + t * 1.257) + (f ? 1.1 : 0)
      const dx = px - mouse.x, dy = py - mouse.y, d2 = dx * dx + dy * dy; if (d2 < .55) { const w = Math.exp(-d2 * 9); az -= w * 9; ax += push.x * w * 160; ay += push.y * w * 160 }
      if (f) { ax += Math.sin(py * 3 + jitter[i] * 30) * .8; ay += Math.cos(px * 2.4 + jitter[i] * 20) * .7 }
      const s = f ? .994 : drag; pos[j] += (px - old[j]) * s + ax * h * h; pos[j + 1] += (py - old[j + 1]) * s + ay * h * h; pos[j + 2] += (pz - old[j + 2]) * s + az * h * h; old[j] = px; old[j + 1] = py; old[j + 2] = pz }
    for (let it = 0; it < 7; it++) {
      for (let q = 0; q < links.length; q += 3) { const a = links[q], b = links[q + 1]; if (free[a] || free[b]) continue; const i = a * 3, j = b * 3, dx = pos[j] - pos[i], dy = pos[j + 1] - pos[i + 1], dz = pos[j + 2] - pos[i + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, c = (d - links[q + 2]) / d * .5 * (d > links[q + 2] ? 1 : .25); pos[i] += dx * c; pos[i + 1] += dy * c; pos[i + 2] += dz * c; pos[j] -= dx * c; pos[j + 1] -= dy * c; pos[j + 2] -= dz * c }
      pinL.forEach((a, m) => { const i = a * 3; pos[i] = L.x + (m % 3) * .045; pos[i + 1] = L.y - (m > 2 ? .07 : 0); pos[i + 2] = L.z }); pinR.forEach((a, m) => { const i = a * 3; pos[i] = R.x - (m % 3) * .045; pos[i + 1] = R.y - (m > 2 ? .07 : 0); pos[i + 2] = R.z })
    }
  }
  // A weight stays only while the one above it stays.
  // How far up the sheet the threads have let go: a ragged edge that climbs and falls with the loop.
  let burst = 0, edgeWas = 0
  function let_go(t) {
    const line = .60 - .28 * smooth(1, 25, t) + .28 * smooth(27.2, 30, t) - burst * .30, back = line > edgeWas; edgeWas = line
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = id(x, y), v = y / (NY - 1), edge = v + (jitter[i] - .5) * .10 + .05 * Math.sin(x * .7 + y * .4); torn[i] = Math.max(0, Math.min(1.2, (edge - line) / .13)); fall[i] = back ? smooth(.9, 1.15, torn[i]) : 1; const held = y === 0 || !free[i - NX]; if (!free[i] && (torn[i] >= 1 || !held)) free[i] = 1; if (free[i] && torn[i] < .92 && held) { free[i] = 0; ramp[i] = 0; const a = Math.max(0, i - NX) * 3; for (let m = 0; m < 3; m++) pos[i * 3 + m] = old[i * 3 + m] = pos[a + m] - (m === 1 ? .06 : 0) } }
  }
  function write() {
    let k = 0; for (let q = 0; q < links.length; q += 3) { const a = links[q] * 3, b = links[q + 1] * 3, j = k * 6; for (let m = 0; m < 3; m++) { lineP[j + m] = pos[a + m]; lineP[j + 3 + m] = pos[b + m] } const g = free[links[q]] || free[links[q + 1]] ? 0 : (1 - Math.min(1, Math.max(torn[links[q]], torn[links[q + 1]]))) * Math.min(ramp[links[q]], ramp[links[q + 1]]); lineG[k * 2] = lineG[k * 2 + 1] = g; k++ }
    for (let i = 0; i < n; i++) { const j = i * 3; sizes[i] = (.72 + (jitter[i] > .9 ? .6 : jitter[i] * .3)) * (1 + .3 * torn[i]) * (free[i] ? fall[i] : ramp[i]); ramp[i] = Math.min(1, ramp[i] + .03); if (free[i] === 1 && (pos[j + 1] < -3.4 || Math.abs(pos[j + 2]) > 5 || pos[j + 1] > 2)) free[i] = 2; if (free[i] === 2) sizes[i] = 0 }
    knots.geometry.attributes.position.needsUpdate = net.geometry.attributes.position.needsUpdate = net.geometry.attributes.glow.needsUpdate = true; knots.geometry.attributes.scale.needsUpdate = true
  }

  // ---- the tunnel: two cones meeting at a point, one blue and open, one red and shut
  const tunnel = new THREE.Group(); tunnel.position.set(0, -.25, -5.0); tunnel.rotation.set(.10, 0, -.34); scene.add(tunnel)
  const cone = (rings, spokes, from, to, dir) => { const P = [], O = []; for (let i = 0; i < rings; i++) { const u = (i + 1) / rings, r = 4.6 * u ** 1.7, m = Math.round(34 + r * 46); for (let k = 0; k < m; k++) { const a = from + (to - from) * k / m; P.push(dir * u ** 1.25 * 6.2, Math.cos(a) * r, Math.sin(a) * r); O.push(u) } } for (let k = 0; k <= spokes; k++) { const a = from + (to - from) * k / spokes; for (let i = 0; i < 100; i++) { const u = (i + 1) / 100, r = 4.6 * u ** 1.7; P.push(dir * u ** 1.25 * 6.2, Math.cos(a) * r, Math.sin(a) * r); O.push(u) } } return [new Float32Array(P), new Float32Array(O)] }
  const flow = 'float k = seed.x; float wave = .5 + .5 * sin(k * 18. - time * 2.0944 * dir); a *= (.25 + .95 * wave) * smoothstep(0., .12, k) * smoothstep(1., .72, k);', T = []
  for (const [dir, tint, core, from, to, gain] of [[-1, '#3f66ff', '#cfdcff', 0, Math.PI * 2, .62], [1, '#ff2420', '#ff9a86', 0, Math.PI * 2, .62]]) { const [P, O] = cone(17, 22, from, to, dir), d = dots(P, { order: O, size: 6.4, tint, core, gain, twinkle: .1, stirred: .8, head: 'uniform float dir;', extra: { dir: { value: dir } }, move: flow }); d.material.uniforms.reveal.value = 1; T.push(d); tunnel.add(d) }
  const stars = []; for (let i = 0; i < 260; i++) stars.push((rnd() - .5) * 16, (rnd() - .5) * 8, -7 + rnd() * 9); const hue = new Float32Array(260).map(() => rnd() < .10 ? 2 : rnd() < .12 ? 1 : 0); scene.add(dots(new Float32Array(stars), { size: 3.4, tint: '#6f8cff', gain: .7, twinkle: .95, tints: hue, move: 's *= .35 + seed.y;' }))

  // Weights already set free: they leave the torn edge, fall, then turn towards you.
  { const m = 1500, P = new Float32Array(m * 3), hue = new Float32Array(m), sz = new Float32Array(m); for (let i = 0; i < m; i++) { P[i * 3] = (rnd() - .5) * 3.1; P[i * 3 + 1] = -.1 - rnd() * .8; P[i * 3 + 2] = (rnd() - .5) * .5; hue[i] = rnd() < .05 ? 1 : 0; sz[i] = .45 + rnd() ** 3 * 1.7 }
    scene.add(dots(P, { size: 5.4, sizes: sz, tints: hue, tint: '#4a74ff', gain: 1.1, twinkle: .3, extra: { amount: api_amount }, head: 'uniform float amount;', move: 'float life = fract(seed.y * 5. + time / 30. * (2. + floor(seed.x * 4.))); float q = life * life; p.x += (p.x * .9 + sin(seed.x * 40. + life * 7.) * .35) * q * 1.5; p.y -= q * 2.6 + sin(life * 6. + seed.x * 20.) * .10; p.z += q * (seed.x - .25) * 6.; a *= smoothstep(0., .08, life) * smoothstep(1., .6, life) * step(seed.x, amount);' })) }

  // ---- the cut-cornered instrument frame
  const hud = new THREE.Group(); hud.position.z = -2.2; scene.add(hud); const W = 10.6, H = 5.75, C = 1.12, f = new Wire()
  const oct = (w, h, c) => { const x = w / 2, y = h / 2, q = [[-x + c, y], [x - c, y], [x, y - c], [x, -y + c], [x - c, -y], [-x + c, -y], [-x, -y + c], [-x, y - c]]; return q.map((a, i) => [a, q[(i + 1) % 8]]) }
  for (const [d, g] of [[0, 1.5], [.10, .5], [.30, 1.1]]) for (const [a, b] of oct(W - d * 2, H - d * 2, C - d * .35)) f.line([...a, 0], [...b, 0], g)
  scene.add; hud.add(wires(f.p, { glow: f.glow, gain: .62, tint: '#3f66ff', beads: 70 }))
  { const P = []; const ring = oct(W - .2, H - .2, C - .04); for (let i = 0; i < 2600; i++) { const [a, b] = ring[Math.floor(rnd() * 8)], t = rnd(), o = rnd() * .19; const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l; P.push(x + nx * o, y + ny * o, 0) } hud.add(dots(new Float32Array(P), { size: 2.1, tint: '#3f66ff', gain: .5, twinkle: .8 })) }
  // Left column: which of the six lines is showing. Right column: the music you hear.
  const cell = (x, y, w, h) => { const P = []; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) P.push(x + (i - w / 2) * .045, y + (j - h / 2) * .045, 0); return new Float32Array(P) }, steps = [], bars = []
  for (let i = 0; i < 6; i++) { const y = 1.25 - i * .46, a = dots(cell(-W / 2 + .62, y, 8, 7), { size: 3.6, tint: '#3f66ff', gain: .5, twinkle: .1 }), b = dots(cell(-W / 2 + .62, y, 8, 7), { size: 3.8, tint: '#ff2420', core: '#ff9a86', gain: 1, twinkle: .1 }); steps.push([a, b]); hud.add(a, b) }
  for (let i = 0; i < 14; i++) { const b = dots(cell(W / 2 - .62, -1.2 + i * .185, 8, 3), { size: 3.4, tint: i > 10 ? '#ff2420' : '#3f66ff', gain: .4, twinkle: .1 }); bars.push(b); hud.add(b) }
  // Its display: one line about what comes next, every five seconds.
  const c = document.createElement('canvas'); c.width = 1900; c.height = 190; const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 7.4 * 190 / 1900), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: tex }, kick: shared.kick }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D map; uniform float kick; varying vec2 vUv; void main(){ vec3 c = texture2D(map, vUv).rgb; vec2 q = fract(vUv * vec2(640., 64.)) - .5; gl_FragColor = vec4(c * (.45 + 1.1 * smoothstep(.62, .2, length(q))) * (1.2 + kick * .2), 1.); }' })); plate.position.set(0, -H / 2 + .80, .02); hud.add(plate); const shade = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 1.0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 vUv; void main(){ vec2 q = abs(vUv - .5) * 2.; gl_FragColor = vec4(.002, .002, .008, .86 * smoothstep(1., .72, q.x) * smoothstep(1., .45, q.y)); }' })); shade.position.set(0, -H / 2 + .80, .01); shade.renderOrder = 5; plate.renderOrder = 6; plate.material.depthTest = false; hud.add(shade)
  let shown = ''; const label = word('MEJALISM CORP', { scale: .40 }), path = new Path2D(label.d)
  function write_plate(i, k) { const [a, b] = AHEAD[i], text = b.slice(0, Math.ceil(Math.min(1, k * 2.4) * b.length)), key = i + text.length; if (key === shown) return; shown = key; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, 1900, 190); g.save(); g.translate(1900 - label.width - 20, 58); g.fillStyle = '#c9d6ff'; g.fill(path); g.restore(); g.textBaseline = 'alphabetic'; g.fillStyle = '#ff3a34'; g.font = '150px "Jacquard 24", serif'; g.fillText(a, 10, 126); const x = 40 + g.measureText(a).width; g.fillStyle = '#a9bcff'; g.font = '500 58px "Hanken Grotesk", sans-serif'; const room = 1900 - label.width - 70 - x, long = g.measureText(b).width; if (long > room) g.font = `500 ${58 * room / long}px "Hanken Grotesk", sans-serif`; g.fillText(text, x, 118); tex.needsUpdate = true }

  lay(); let last = -1, level = 0; const plane = new THREE.Plane(new V3(0, 0, 1), -.1), hit = new V3()
  const api = {
    scene, camera, grade: { glow: .62, lines: .35, grain: 1.0 }, look: new V3(0, .02, 0), distance: 11.2, stage: 0, jolt: 0,
    update(t, k, dt) {
      const pull = .5 - .5 * Math.cos(t * Math.PI * 2 / 10), tug = Math.sin(t * Math.PI * 2 / 3.75) * .5; burst *= Math.exp(-dt * .55); api.jolt *= Math.exp(-dt * 5)
      L.set(-1.70 - pull * .16, 1.02 + tug * .05, .35); R.set(1.70 + pull * .16, .92 - tug * .05, .30)
      aim(left, L, .64 + tug * .04, pull * .08); aim(right, R, .72 - tug * .04, -pull * .08)
      const gone = Math.abs(t - last); if (last < 0 || Math.min(gone, 30 - gone) > 1) for (let i = last < 0 ? -110 : 0; i < 70; i++) { let_go(t); step(1 / 40, t, k) } last = t; let_go(t); const s = Math.max(1, Math.min(3, Math.round(dt * 60))); for (let i = 0; i < s; i++) step(1 / 60, t, k); write()
      tunnel.rotation.x = .10 + t / 30 * Math.PI * 2 * .5 * 0 + shared.pointer.value.y * 0; tunnel.children.forEach((d, i) => { d.rotation.x = (i ? -1 : 1) * t / 30 * Math.PI * 2 / 22 * 4; d.set('gain', .80 + k.kick * .35 + burst * .5) })
      const i = Math.floor(t / 5) % 6; api.stage = i; write_plate(i, t / 5 % 1); api_amount.value = .30 + .70 * smooth(1, 25, t) * (1 - smooth(27.5, 29.8, t)) + burst * .4; steps.forEach(([a, b], j) => { a.visible = j !== i; b.visible = j === i }); level = Math.max(level * Math.exp(-dt * 3), .15 + k.kick * .62 + k.hat * .25); bars.forEach((b, j) => b.set('gain', j / 14 < level ? .95 : .14))
      lamps.red.value.set(3.6, -1.2, -1.5); lamps.redPower.value = .35 + k.kick * .2; lamps.blue.value.set(0, -1.2, .2); lamps.bluePower.value = 1.0 + burst * .5; lamps.key.value.set(0, .80, .62)
    },
    point(ray) { if (ray && ray.ray.intersectPlane(plane, hit)) { if (mouse.x > 8) was.copy(hit); mouse.copy(hit) } else mouse.set(9, 9, 9), was.set(9, 9, 9) },
    press(ray) { burst = 1; api.jolt = .6; if (ray.ray.intersectPlane(plane, hit)) for (let i = 0; i < n; i++) { const j = i * 3, dx = pos[j] - hit.x, dy = pos[j + 1] - hit.y, w = Math.exp(-(dx * dx + dy * dy) * 1.6) * .10; old[j] -= dx * w; old[j + 1] -= dy * w; old[j + 2] -= w * 1.1 } return { what: 'lattice', sound: 'chime' } },
    hover(ray) { return !!ray.ray.intersectPlane(plane, hit) && Math.abs(hit.x) < 1.9 && hit.y < 1.1 && hit.y > -1.7 }, restart() { last = -1 },
    reset() { lay(); free.fill(0); ramp.fill(1); last = -1; burst = level = edgeWas = api.jolt = 0; mouse.set(9, 9, 9); was.set(9, 9, 9) },
  }
  return api
}
