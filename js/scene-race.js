// The gap. Two windows cut in a dark wall. Behind the first, two heads against a blue screen: open weights and closed ones,
// as far apart as their scores. Behind the second, the two cones of the race, one blue and one red, meeting at a point.
import * as THREE from '../vendor/three.module.js'
import { shared, smooth, seeded } from './shared.js'
import { people } from './people.js'
import { dots, wires, ribbons, lamps } from './ink.js'
import { person } from './figures.js'
import { Wire } from './wire.js'
import { panel, news, sign, JACQUARD, HANKEN, PALE, RED, BLUE } from './plate.js'
import { RACE } from './facts.js'

const V3 = THREE.Vector3, W = 6.3, H = 4.15, C = .98, APART = 6.75
const oct = (w, h, c) => { const x = w / 2, y = h / 2; return [[-x + c, y], [x - c, y], [x, y - c], [x, -y + c], [x - c, -y], [-x + c, -y], [-x, -y + c], [-x, y - c]] }
export async function build() {
  const kit = await people(), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 16 / 9, .5, 80), rnd = seeded(51)
  // ---- the wall and its two windows
  const s = new THREE.Shape([[-30, 18], [30, 18], [30, -18], [-30, -18]].map(p => new THREE.Vector2(...p))); for (const m of [-1, 1]) s.holes.push(new THREE.Path(oct(W - .62, H - .62, C - .18).map(([x, y]) => new THREE.Vector2(x + m * APART / 2, y))))
  const wall = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: 0x010103, side: THREE.DoubleSide })); wall.position.z = -.04; scene.add(wall)
  const between = new THREE.Mesh(new THREE.PlaneGeometry(9, 14), wall.material); between.rotation.y = Math.PI / 2; between.position.set(0, 0, -4.6); scene.add(between)
  const bars = [], lights = []
  const frame = side => {
    const g = new THREE.Group(); g.position.x = side * APART / 2; scene.add(g); const f = new Wire(); for (const [d, k] of [[0, 1.5], [.07, .5], [.24, .6], [.31, 1.3]]) { const q = oct(W - d * 2, H - d * 2, C - d * .6); q.forEach((a, i) => f.line([...a, 0], [...q[(i + 1) % 8], 0], k)) } g.add(wires(f.p, { glow: f.glow, gain: .75, tint: '#3f66ff', beads: 60 }))
    { const P = [], ring = oct(W - .14, H - .14, C - .05); for (let i = 0; i < 1500; i++) { const a = ring[i % 8], b = ring[(i + 1) % 8], t = rnd(), o = rnd() * .17, l = Math.hypot(b[0] - a[0], b[1] - a[1]); P.push(a[0] + (b[0] - a[0]) * t + (b[1] - a[1]) / l * o, a[1] + (b[1] - a[1]) * t - (b[0] - a[0]) / l * o, 0) } g.add(dots(new Float32Array(P), { size: 5.0, tint: '#3f66ff', gain: .95, twinkle: .8 })) }
    // Instrument blocks: columns left and right, short rows at the corners.
    const block = (x, y, w, h, tint, gain, wear = 11) => { const P = []; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if ((i * 7 + j * 13 + w) % wear) P.push(x + i * .046, y - j * .046, .01); const d = dots(new Float32Array(P), { size: 6.6, tint, core: tint === '#ff2420' ? '#ff9a86' : '#9fb6ff', gain, twinkle: .35, stirred: .7 }); g.add(d); return d }
    const x = W / 2, y = H / 2; for (let i = 0; i < 5; i++) for (const m of [-1, 1]) { const hot = (i + (m > 0 ? 2 : 0) + (side > 0 ? 1 : 0)) % 5 === 1; lights.push([block(m > 0 ? x - .52 : -x + .29, 1.02 - i * .43, 6, 7, hot ? '#ff2420' : '#3f66ff', .5, 3 + (i * 5 + side + 2) % 9), hot, i, m * side]) }
    block(-x + C + .1, y - .36, 26, 3, '#3f66ff', .5, 5); block(x - C - 1.35, y - .36, 26, 3, '#3f66ff', .45, 7); block(-x + C + .1, -y + .46, 20, 3, '#3f66ff', .45, 4); for (let i = 0; i < 12; i++) bars.push(block(x - C - 1.35 + i * .10, -y + .46, 2, 3, i > 8 ? '#ff2420' : '#3f66ff', .5, 99))
    return g
  }, left = frame(-1), right = frame(1)

  // ---- the first window: heads as dark cut-outs, lit only along the hair and the profile
  const tube = new THREE.Mesh(new THREE.PlaneGeometry(11, H * 2.1), new THREE.ShaderMaterial({ uniforms: { kick: shared.kick, time: shared.time, near: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float kick, time, near; varying vec2 vUv; void main(){ vec2 q = (vUv - vec2(.69, .44)) * vec2(2.1, 1.7); float g = exp(-dot(q, q) * 3.4), row = .72 + .28 * sin(vUv.y * 760.); vec3 c = mix(vec3(.004, .007, .05), vec3(.035, .075, .55), g) * row * (1. + kick * .22); c *= .94 + .06 * sin(vUv.y * 11. - time * 1.2566); gl_FragColor = vec4(c, 1.); }' })); tube.position.set(-5.5, 0, -5.6); scene.add(tube)
  const dark = { tone: { deep: '#000001', shade: '#010102', mid: '#020205', light: '#05040c', hot: '#3a4480', gloss: .12 }, jacket: { deep: '#000001', shade: '#010102', mid: '#05040a', light: '#0b0912' } }
  const him = new THREE.Group(), hb = new THREE.Group(); hb.position.set(0, -6.75, 0); him.add(hb); him.scale.setScalar(1.0); scene.add(him); person(kit, hb, { ...dark, hair: '#0c0a16', cut: 'if (vP.z > -.12) discard;' })
  const her = new THREE.Group(), wb = new THREE.Group(); wb.position.set(0, -6.75, 0); her.add(wb); her.scale.setScalar(.97); scene.add(her)
  wb.add(new THREE.Mesh(kit.mesh('her.p', 'her.n', 'her.i'), new THREE.ShaderMaterial({ uniforms: { red: lamps.red, power: lamps.redPower }, vertexShader: 'varying vec3 vN, vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'uniform vec3 red; uniform float power; varying vec3 vN, vP; void main(){ if (vP.z > -.12) discard; vec3 N = normalize(vN), V = normalize(cameraPosition - vP), R = red - vP; float l = length(R), f = 1. - max(dot(N, V), 0.), r = max(0., dot(N, R / l)) * power / (1. + l * l * .3); gl_FragColor = vec4(vec3(.0012, .0014, .004) + vec3(.62, .09, .05) * smoothstep(.10, .5, r * f * 1.5) * .55 + vec3(.05, .10, .5) * pow(f, 5.) * .30, 1.); }' })))
  // Her hair is solid dark, with light caught on some of the strands.
  { const h = kit.get('her.hair'), per = kit.per('her.hair'), P = [], G = []; for (let q = 0; q < h.length / 3 / per; q++) { const lit = (q * 7919 % 101) / 101; for (let i = 0; i + 2 < per; i += 2) { const a = (q * per + i) * 3, b = a + 6, u = i / per, g = lit > .55 ? Math.max(0, Math.sin(u * 23 + q * .7)) ** 5 * (.4 + lit) * (1 - u * .5) : 0; P.push(h[a], h[a + 1], h[a + 2], h[b], h[b + 1], h[b + 2]); G.push(g, g) } }
    wb.add(new THREE.Mesh(ribbons(h, per, { width: .05 }), new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'attribute vec3 tangent, strand; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vec3 T = normalize(mat3(modelMatrix) * tangent), V = normalize(cameraPosition - w.xyz); w.xyz += normalize(cross(T, V)) * strand.x; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'void main(){ gl_FragColor = vec4(.0014, .0015, .004, 1.); }' })), wires(new Float32Array(P), { glow: G, gain: .85, tint: '#8fb0ff', stirred: .4 })) }
  // The distance between them, ruled in red.
  const span = { x0: { value: 0 }, x1: { value: 1 } }, ruler = dots(new Float32Array(Array.from({ length: 40 * 3 }, () => 0)), { order: Float32Array.from({ length: 40 }, (_, i) => i / 39), size: 6.4, tint: '#ff2420', core: '#ff9a86', gain: 1.2, twinkle: 0, stirred: .4, extra: span, head: 'uniform float x0, x1;', move: 'float u = position.x; p = vec3(mix(x0, x1, seed.x), 0., 0.); s *= 1. + 1.1 * step(.985, abs(seed.x * 2. - 1.));' }); scene.add(ruler)
  const count = panel(1.5, .72, { tall: 8, gain: 1.15, px: 260 }); scene.add(count)

  // ---- the second window: two cones of dots, mouth to mouth, and two nets of lines between them
  const pit = new THREE.Group(); pit.position.set(APART / 2, 0, -3.3); pit.rotation.set(0, 0, -.12); scene.add(pit); const cones = []
  const cone = (dir, tint, core) => { const P = [], O = [], R = 2.9, D = 4.4, ring = 15, spoke = 20, at = (u, a) => [dir * u ** 1.25 * D, Math.cos(a) * R * u ** 1.7, Math.sin(a) * R * u ** 1.7]; for (let i = 1; i <= ring; i++) { const u = i / ring, m = Math.round(26 + 170 * u ** 1.7); for (let j = 0; j < m; j++) { P.push(...at(u, j / m * Math.PI * 2)); O.push(u) } } for (let j = 0; j < spoke; j++) for (let i = 1; i <= 78; i++) { P.push(...at(i / 78, j / spoke * Math.PI * 2)); O.push(i / 78) }
    const d = dots(new Float32Array(P), { order: new Float32Array(O), size: 7.4, tint, core, gain: 1.1, twinkle: .1, stirred: .8, extra: { fill: { value: 1 }, lit: { value: 0 } }, head: 'uniform float fill, lit;', move: 'float k = seed.x, wave = .5 + .5 * sin(k * 18. - time * 2.0944); a *= (.30 + .9 * wave) * smoothstep(0., .10, k) * (.55 + .60 * step(k, fill)) * (1. + lit); a *= step((modelMatrix * vec4(p, 1.)).z, -.1);' }); pit.add(d); cones.push(d); return d }
  cone(-1, '#3f66ff', '#7f9dff'); cone(1, '#ff2420', '#ff9a86')
  { const Q = [], G = []; for (const m of [-1, 1]) { const at = (a, r) => { const q = Math.PI / 2 * m + a, z = -r * .5; return [Math.cos(q) * r, Math.sin(q) * r * 1.0, z] }; for (let i = 0; i <= 14; i++) { const a = (i / 14 - .5) * 1.25; for (let j = 0; j < 26; j++) { const r0 = .12 + (j / 26) ** 1.5 * 4.2, r1 = .12 + ((j + 1) / 26) ** 1.5 * 4.2; Q.push(...at(a, r0), ...at(a, r1)); G.push(1 - j / 34, 1 - (j + 1) / 34); if (i) { const b = ((i - 1) / 14 - .5) * 1.25; Q.push(...at(a, r1), ...at(b, r1)); G.push(1 - j / 34, 1 - j / 34) } } } } const net = wires(new Float32Array(Q), { glow: G, gain: .34, tint: '#3f66ff', stirred: .7, move: 'a *= step((modelMatrix * vec4(p, 1.)).z, -.1);' }); net.rotation.z = .42; pit.add(net); cones.net = net }
  const core = dots(new Float32Array([0, 0, .1]), { size: 46, tint: '#b04cff', core: '#ffffff', gain: 1, twinkle: 0, stirred: 0 }); pit.add(core)
  { const P = [], Q = new Float32Array(150).map(() => rnd() < .3 ? 2 : 0); for (let i = 0; i < 150; i++) P.push((rnd() - .5) * 7, (rnd() - .5) * 5, -3 + rnd() * 4); pit.add(dots(new Float32Array(P), { tints: Q, size: 6, tint: '#6f8cff', gain: .8, twinkle: .9, move: 's *= .35 + seed.y; a *= step((modelMatrix * vec4(p, 1.)).z, -.1);' })) }
  const tagA = panel(1.9, .62, { tall: 8, gain: 1.1, px: 260 }), tagB = panel(1.9, .62, { tall: 8, gain: 1.1, px: 260 }); tagA.position.set(APART / 2 - 1.55, 1.12, .02); tagB.position.set(APART / 2 + 1.55, -1.12, .02); scene.add(tagA, tagB)
  const tag = (p, name, v, color, right) => p.paint(name + v, (g, w) => { g.textAlign = right ? 'right' : 'left'; const x = right ? w - 2 : 2; g.fillStyle = color; g.font = `66px ${JACQUARD}`; g.fillText(v, x, 54); g.font = `500 27px ${HANKEN}`; g.fillText(name, x, 90) })
  const plate = news(RACE, 6.6, 1.06, { tall: 8, head: 44, body: 19, name: false, align: 'center' }); plate.position.set(0, -H / 2 - .58, 0); scene.add(plate)
  const top = panel(3.2, .5, { tall: 8, gain: .8 }); top.paint('name', (g, w) => sign(g, w / 2 - 242, 24, 58)); top.position.set(0, H / 2 + .42, 0); scene.add(top)

  const rooms = [-1, 1].map(m => new THREE.Box3(new V3(m * APART / 2 - W / 2, -H / 2, -.1), new V3(m * APART / 2 + W / 2, H / 2, .1))); let push = 0, jolt = 0, flare = 0, skip = 0, level = 0
  const api = {
    scene, camera, grade: { glow: .62, lines: .55, grain: 1.05 }, look: new V3(0, -.12, -.3), distance: 17.6,
    get jolt() { return jolt },
    update(t, k, dt) {
      const i = (Math.floor(t / 5) + skip) % 6, u = t % 5 / 5, breath = Math.sin(t * Math.PI * 2 / 5), Y = Math.PI * 2 / 30; jolt *= Math.exp(-dt * 5); push *= Math.exp(-dt * 1.5); flare *= Math.exp(-dt * 1.3); api.stage = i
      // Points apart on the Epoch index. Only measured numbers are written out; the heads glide from one to the next.
      const NOW = [9, 9, 8, 16, 16, 16], PAST = [16, 9, 9, 8, 16, 16], go = smooth(0, .4, u), gap = i === 3 ? 8 : i === 4 ? 8 + 8 * go : PAST[i] + (NOW[i] - PAST[i]) * go, d = .13 + gap * .052 + push * .28, mid = -APART / 2 - .02
      him.position.set(mid - 1.50 - d, .06 + breath * .01, -3.0); him.rotation.set(0, Math.PI / 2 + .06, 0); him.rotation.z = -.13 - .012 * breath; her.position.set(mid + 1.46 + d, .0 - breath * .01, -3.0); her.rotation.set(0, -Math.PI / 2 - .06, 0); her.rotation.z = .10 + .012 * breath
      ruler.position.set(mid, -.46, -1.6); span.x0.value = -d * .92; span.x1.value = d * .92; const shown = [9, 9, 8, null, 16, 16][i]; count.position.set(mid, -1.02, -1.55); count.visible = shown !== null; count.paint('n' + shown, (g, w) => { g.textAlign = 'center'; g.fillStyle = RED; g.font = `80px ${JACQUARD}`; g.fillText(shown, w / 2, 62); g.fillStyle = PALE; g.font = `500 25px ${HANKEN}`; g.fillText(i === 2 ? 'points on average' : 'points', w / 2, 92) }); count.set('gain', 1.15 * smooth(.25, .45, u))
      tag(tagA, 'best open weights', i < 3 ? '146' : '161', BLUE); tag(tagB, 'best closed model', i < 4 ? '155' : '177', RED, true)
      cones[0].material.uniforms.fill.value = i < 3 ? .58 : i === 3 ? .58 + .16 * go : .74; cones[1].material.uniforms.fill.value = i < 4 ? .66 : i === 4 ? .66 + .34 * go : 1; cones[0].material.uniforms.lit.value = (i === 3 ? 1 - smooth(.1, .9, u) : 0) + flare; cones[1].material.uniforms.lit.value = (i === 4 ? 1 - smooth(.1, .9, u) : 0) + flare
      cones.forEach((c, j) => { c.rotation.x = (j ? -1 : 1) * t * Y / 20 * 4; c.set('gain', 1.05 + k.kick * .35) }); cones.net.set('gain', .52 + k.kick * .16 + flare * .3); core.set('size', 40 + k.kick * 26 + flare * 60); pit.rotation.y = .24 * Math.sin(t * Y) ; pit.rotation.x = .12 * Math.cos(t * Y)
      level = Math.max(level * Math.exp(-dt * 3), .15 + k.kick * .62 + k.hat * .25); bars.forEach((b, j) => b.set('gain', (j % 12) / 12 < level ? 1 : .16)); lights.forEach(([b, hot, j, m]) => b.set('gain', hot ? .9 + .8 * (Math.sin(t * Y * 6 + j) > 0) : .62 + .35 * Math.max(0, Math.sin(t * Y * (3 + j) + m)))); plate.write(i, u)
      lamps.key.value.set(0, .95, -.30); lamps.red.value.set(mid, -.65, -3.3); lamps.redPower.value = .26 + k.kick * .14 + push * .5; lamps.blue.value.set(mid, 3.5, -3.6); lamps.bluePower.value = .55
    },
    press(ray) { const r = ray.ray; if (r.intersectsBox(rooms[0])) { push = 1; return { what: 'heads', sound: 'thump' } } if (r.intersectsBox(rooms[1])) { flare = 1; jolt = .6; return { what: 'cones', sound: 'chime' } } if (ray.intersectObject(plate).length) { skip = (skip + 1) % 6; return { what: 'line', sound: 'key' } } return { what: 'air', sound: 'bell' } },
    hover(ray) { return r2(ray) || ray.intersectObject(plate).length > 0 },
    restart() { skip = 0 }, get skip() { return skip }, reset(from = 0) { skip = from; push = jolt = flare = level = 0 },
  }, r2 = ray => rooms.some(b => ray.ray.intersectsBox(b))
  return api
}
