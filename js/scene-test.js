// Under test. A face very near, and a measuring sheet that slides over it. Each test of the year is read off the sheet.
import * as THREE from '../vendor/three.module.js'
import { smooth, seeded } from './shared.js'
import { close } from './people.js'
import { dots, wires, lamps } from './ink.js'
import { flesh, mouthMesh, riding, ride } from './flesh.js'
import { panel, sign, JACQUARD, HANKEN, PALE, RED, BLUE } from './plate.js'
import { BENCH } from './facts.js'

const V3 = THREE.Vector3, S = 10, MID = new V3(0, 6.83, 1.22), TALL = 7.4, END = 5
const SHORT = { 'ARC-AGI-3': 'ARC-3', 'ARC-AGI-2': 'ARC-2', 'FrontierMath tier 4': 'Math', 'GPQA Diamond': 'GPQA', 'HLE-Diamond': 'HLE', 'Terminal-Bench 4.1': 'Terminal' }
export async function build() {
  const kit = await close(), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 16 / 9, .5, 80), rnd = seeded(21), parted = { value: .1 }
  // ---- the face
  const face = new THREE.Group(), body = new THREE.Group(); body.scale.setScalar(S); body.position.copy(MID).multiplyScalar(-S); face.add(body); scene.add(face)
  body.add(mouthMesh(kit, flesh({ parted })))
  { const g = kit.mesh('upper.p', 'upper.n', 'upper.i'); body.add(new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying vec3 vN; varying float vZ; void main(){ vN = mat3(modelMatrix) * normal; vZ = position.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 vN; varying float vZ; void main(){ float k = dot(normalize(vN), normalize(vec3(.5, -.2, .8))) * .5 + .5; gl_FragColor = vec4(mix(vec3(.02, .014, .012), vec3(.42, .36, .29), smoothstep(.55, .95, k) * smoothstep(1.05, 1.2, vZ)), 1.); }' }))) }
  // Dots that follow the lips, and loose points on the skin.
  const lines = [['lipx', 1.5], ['lipy', 1.2]].map(([k, gain]) => { const P = kit.get(k + '.p'), d = ride(dots(P, { N: kit.get(k + '.n'), size: 7.0, gain, tint: '#3f66ff', core: '#a9c0ff', twinkle: .3, stirred: .5, ...riding(parted, .003) }), kit.get(k + '.d')); body.add(d); return d })
  { const p = kit.get('lips.p'), m = kit.get('lips.n'), P = [], N = [], Z = []; for (let i = 0; i < 520; i++) { const j = Math.floor(rnd() * p.length / 3) * 3; if (p[j + 2] < .8 || p[j + 1] > 7.24 || p[j + 1] < 6.3) continue; P.push(p[j], p[j + 1], p[j + 2]); N.push(m[j], m[j + 1], m[j + 2]); Z.push(.5 + rnd() ** 4 * 1.7) } body.add(dots(new Float32Array(P), { N, sizes: new Float32Array(Z), size: 6.4, tint: '#4a70ff', gain: 1.1, twinkle: .8, stirred: .6 })) }
  // Loose light in front of the profile.
  { const P = []; for (let i = 0; i < 300; i++) P.push((rnd() - .2) * 13, (rnd() - .5) * 8, (rnd() - .4) * 6); scene.add(dots(new Float32Array(P), { size: 6.0, tint: '#5f80ff', gain: .7, twinkle: .95, move: 's *= .4 + seed.y; p.y += sin(time * .20944 + seed.x * 20.) * .2;' })) }

  // ---- the measuring sheet
  const W = 7.7, H = 4.7, sheet = new THREE.Group(); scene.add(sheet)
  { const P = [], Z = [], row = (a, b, n, s) => { for (let i = 0; i <= n; i++) { P.push(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, 0); Z.push(s) } }, x = W / 2, y = H / 2
    row([-x, y], [x, y], 124, 1); row([-x, -y], [x, -y], 124, 1); row([-x, -y], [-x, y], 78, 1); row([x, -y], [x, y], 78, 1); for (let i = 0; i <= 10; i++) { const u = -x + W * i / 10; row([u, -.10 - (i % 5 ? 0 : .10)], [u, .10 + (i % 5 ? 0 : .10)], i % 5 ? 4 : 8, .8) } for (let i = 1; i < 4; i++) row([-x, -y + H * i / 4], [-x + .22, -y + H * i / 4], 5, .8), row([x - .22, -y + H * i / 4], [x, -y + H * i / 4], 5, .8)
    sheet.add(dots(new Float32Array(P), { sizes: new Float32Array(Z), size: 5.8, tint: '#4a70ff', core: '#dfe8ff', gain: 1.05, twinkle: .12, stirred: .35 }))
    // Corner marks: small filled blocks.
    const Q = [], cell = (cx, cy, w, h) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if ((i * 7 + j * 5) % 11 < 9) Q.push(cx + i * .055, cy - j * .055, 0) }; cell(x - 1.05, y - .09, 17, 3); cell(x - .30, y - .30, 4, 9); cell(-x + .09, -y + .24, 9, 3); cell(-x + .09, y - .09, 5, 2); sheet.add(dots(new Float32Array(Q), { size: 6.6, tint: '#3f66ff', gain: .62, twinkle: .5, stirred: .35 })) }
  // The scale runs from 0 to 100 through the middle of the sheet. Beads: white is the start of the year, red is now, blue is the best open weight.
  const at = v => -W / 2 + W * v / 100, rail = [], N = 100; for (let i = 0; i <= N; i++) rail.push(-W / 2 + W * i / N, 0, 0)
  const reach = { reach: { value: 0 }, start: { value: 0 } }, line = dots(new Float32Array(rail), { size: 8.6, tint: '#4a70ff', gain: 1, twinkle: 0, stirred: .3, extra: reach, head: 'uniform float reach, start;', move: `float u = p.x / ${W.toFixed(2)} + .5; float hit = step(start, u) * step(u, reach); vC = mix(tint, vec3(1., .07, .06), hit); s *= 1. + hit * .7; a *= .55 + hit * .8;` }); sheet.add(line)
  const bead = (tint, core) => { const d = dots(new Float32Array([0, 0, .02]), { size: 40, tint, core, gain: 1, twinkle: 0, stirred: 0 }); sheet.add(d); return d }, was = bead('#c9d4ff', '#ffffff'), now = bead('#ff1f1c', '#ff9a8a'), open = bead('#3f66ff', '#e6ecff')
  const cap = panel(4.5, 1.02, { tall: TALL }), foot = panel(4.5, .92, { tall: TALL }), tag = () => { const p = panel(1.25, .46, { tall: TALL, px: 240 }); sheet.add(p); return p }; cap.position.set(W / 2 - 2.45, H / 2 - .78, .01); foot.position.set(W / 2 - 2.45, -H / 2 + .66, .01); sheet.add(cap, foot); const tags = [tag(), tag(), tag()]
  const number = (p, v, color) => p.paint(v + color, (g, w) => { g.textAlign = 'center'; g.fillStyle = color; g.font = `84px ${JACQUARD}`; g.fillText(v === null ? '' : v + '%', w / 2, 76) })
  // Readings pinned to the skin, as in the print: the scores of the other tests.
  const pins = [[-3.7, 1.55, 1.2], [-4.6, -.55, 1.6], [-2.6, 2.6, 2.0], [-3.1, -2.05, 2.2], [1.1, -2.45, 2.3]].map(([x, y, z], i) => { const p = panel(1.7, .36, { tall: TALL, gain: .95, px: 240 }); p.position.set(x, y, z); p.rotation.set(0, .28, .05 * (i % 2 ? 1 : -1)); scene.add(p); return p })
  const ball = new THREE.Sphere(new V3(0, 0, 1), 2.2), sheetHit = new THREE.Mesh(new THREE.PlaneGeometry(W, H)); sheetHit.visible = false; sheet.add(sheetHit)

  let skip = 0, jolt = 0, tap = 0
  const api = {
    scene, camera, grade: { glow: .60, lines: .15, grain: 1.1 }, look: new V3(1.75, -.2, 0), distance: 17.6,
    get jolt() { return jolt },
    update(t, k, dt) {
      const i = (Math.floor(t / END) + skip) % 6, u = t % END / END, r = BENCH[i], sway = Math.sin(t * Math.PI * 2 / 15), slow = Math.sin(t * Math.PI * 2 / 30); jolt *= Math.exp(-dt * 5); tap *= Math.exp(-dt * 3); api.stage = i
      face.rotation.set(-.16 + .015 * sway, 1.10 + .035 * slow, .05, 'YXZ'); face.position.set(-1.15, -.15 + .03 * sway, 0); parted.value = .13 + .035 * sway + tap * .12
      // The sheet slides in for each test, reads, and lifts away.
      const come = smooth(0, .16, u) * (1 - smooth(.93, 1, u)); sheet.position.set(2.02 + (1 - come) * 2.2, .10 + .05 * slow, 2.55); sheet.rotation.set(.04, -.30 + (1 - come) * .5 + .03 * sway, -.065, 'YXZ')
      const go = smooth(.20, .62, u), from = r.start ? r.start[0] : 0, v = from + (r.now[0] - from) * go; reach.start.value = from / 100; reach.reach.value = r.start ? v / 100 : go * r.now[0] / 100
      was.visible = !!r.start; was.position.x = at(from); now.position.x = at(r.start ? v : r.now[0] * go); now.set('size', 40 + k.kick * 10 + tap * 18); open.position.x = at(r.open[0]); open.set('gain', smooth(.45, .6, u)); was.set('gain', smooth(.08, .2, u))
      cap.paint('c' + i, (g, W) => { g.fillStyle = PALE; g.font = `62px ${JACQUARD}`; g.fillText(r.name, 3, 50); g.fillStyle = BLUE; g.font = `500 21px ${HANKEN}`; const long = g.measureText(r.what).width; if (long > W - 8) g.font = `500 ${21 * (W - 8) / long}px ${HANKEN}`; g.fillText(r.what, 4, 86) })
      foot.paint('f' + i, (g, W) => { g.font = `500 21px ${HANKEN}`; [[PALE, r.start ? 'white: start of 2026' : 'no white mark: this test is new'], [RED, 'red: best score now'], [BLUE, 'blue: best open weights']].forEach(([c, s], j) => { g.fillStyle = c; g.fillText(s, 2, 24 + j * 31) }); sign(g, W - 186, 62, 19, '#8fa6f0') })
      const near = r.start && Math.abs(at(r.now[0]) - at(from)) < 1.3, places = [[from, .42, PALE, r.start], [Math.round((r.start ? v : r.now[0] * go) * 10) / 10, .42, RED, true], [r.open[0], -.46, BLUE, true]]
      tags.forEach((p, j) => { const [n, y, color, on] = places[j]; p.visible = !!on && (j !== 0 || !near); number(p, n, color); p.position.set(Math.max(-W / 2 + .62, Math.min(W / 2 - .62, at(n))), y, .02); p.set('gain', 1.2 * (j === 2 ? smooth(.5, .62, u) : smooth(.08, .2, u)) * come) }); cap.set('gain', .95 * come); foot.set('gain', .85 * come)
      pins.forEach((p, j) => { const o = BENCH[(i + 1 + j) % 6]; p.paint(o.name, g => { g.fillStyle = '#7f9bff'; g.font = `600 56px ${HANKEN}`; g.fillText(`${SHORT[o.name]} ${o.now[0]}`, 4, 74) }); p.set('gain', .55 + .5 * (Math.sin(t * Math.PI * 2 / 5 + j * 1.9) > -.5)) })
      lines[0].set('gain', 1.5 + k.kick * .5 + tap); lines[1].set('gain', 1.15 + k.kick * .3 + tap)
      lamps.key.value.set(-.10, .70, .70); lamps.red.value.set(3.6, -3.5, 4.5); lamps.redPower.value = .9; lamps.blue.value.set(6.5, 2.2, 1.5); lamps.bluePower.value = .85 + k.kick * .2
    },
    press(ray) { if (ray.intersectObject(sheetHit).length) { skip = (skip + 1) % 6; jolt = 1; return { what: 'sheet', sound: 'key' } } if (ray.ray.intersectsSphere(ball)) { tap = 1; return { what: 'mouth', sound: 'thump' } } return { what: 'air', sound: 'bell' } },
    hover(ray) { return ray.intersectObject(sheetHit).length > 0 || ray.ray.intersectsSphere(ball) },
    restart() { skip = 0 }, get skip() { return skip }, reset(from = 0) { skip = from; jolt = tap = 0 },
  }
  return api
}
