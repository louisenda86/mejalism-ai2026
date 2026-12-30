// Found. Two faces, and between them loose points that settle until many sit exactly one unit apart.
// Every pair at that distance is joined by a red line: the question behind the geometry conjecture that fell in May.
import * as THREE from '../vendor/three.module.js'
import { smooth, seeded } from './shared.js'
import { people, close } from './people.js'
import { ink, dots, wires, lamps } from './ink.js'
import { person, contours, longHair } from './figures.js'
import { news } from './plate.js'
import { FINDS } from './facts.js'

const V3 = THREE.Vector3, UNIT = .29, FRONT = 1.12
export async function build() {
  const [kit, near] = await Promise.all([people(), close()]), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(22, 16 / 9, .5, 60), rnd = seeded(14)
  // Each head turns about its neck.
  const head = () => { const at = new THREE.Group(), body = new THREE.Group(); body.position.set(0, -6.75, -.15); at.add(body); scene.add(at); return { at, body } }, her = head(), him = head()
  // ---- the woman: skin first, then light laid over it
  her.body.add(new THREE.Mesh(near.mesh('girl.p', 'girl.n', 'girl.i', { grown: 'girl.s' }), ink({ deep: '#050202', shade: '#1d0b08', mid: '#6e3220', light: '#b56a42', gloss: .5, attrs: 'attribute float grown; varying float vG;', move: 'vG = grown;', mask: `
    float ax = abs(vL.x) / .215, y = vL.y - 6.79; float lip = step(ax, 1.) * smoothstep(-.012, .012, y > 0. ? .085 * (1. - ax * ax) - y : .115 * sqrt(max(0., 1. - ax * ax)) + y) * step(1.05, vL.z); vec3 m = mix(vec3(1.), vec3(1.55, .30, .26), lip * .9); m *= 1. - .55 * lip * smoothstep(.014, .0, abs(y)); g += lip * .5;
    float lash = smoothstep(.022, .008, abs(vL.y - 7.345 + .05 * cos((abs(vL.x) - .27) * 6.))) * smoothstep(.13, .17, abs(vL.x)) * smoothstep(.43, .38, abs(vL.x)) * step(.9, vL.z); m *= 1. - .9 * lash; m = mix(m, vec3(.02, .04, .16), smoothstep(.3, .7, vG)); g *= 1. - smoothstep(.2, .6, vG);` })))
  const rows = contours(kit, rnd, { size: 4.3, gain: 1.0, tint: '#3f66ff', stirred: .7 }), hair = longHair(kit, { size: 4.0, gain: .85, core: '#a9c0ff', stirred: .8 }); her.body.add(rows, hair)
  { const P = [], Z = []; for (const [r, R, n] of [[.0, .225, 96], [.035, .225, 90], [-.035, .225, 90], [0, .255, 100], [0, .195, 84]]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; P.push(-.80 + r * .7, 6.86 + Math.cos(a) * R * 1.12, .02 + Math.sin(a) * R); Z.push(.8 + .5 * (i % 7 === 0)) } her.body.add(dots(new Float32Array(P), { sizes: new Float32Array(Z), size: 5.6, tint: '#4a74ff', gain: 1.1, twinkle: .4, stirred: .6 })) }
  // ---- the man: nearly all of him in the dark, edged in red
  person(kit, him.body, { hair: '#1e0c08', tone: { deep: '#010101', shade: '#040203', mid: '#100705', light: '#1a0c08', hot: '#8a5a48', gloss: .30 }, jacket: { mid: '#17131d', light: '#2c2636' } })

  // ---- the ruled lines
  { const P = [], Z = [], run = (a, b, step) => { const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step); for (let i = 0; i <= n; i++) { P.push(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, FRONT); Z.push(i % 10 ? .8 : 1.7) } }; for (const [y, x0, x1] of [[.92, -.95, 1.85], [.50, -1.7, 1.75], [.20, -1.75, 1.9], [-.06, -1.6, 1.8], [-.52, -1.3, 2.0]]) run([x0, y], [x1, y], .026); for (const [x, y0, y1] of [[-1.12, -.80, .92], [1.08, -.78, 1.12]]) run([x, y0], [x, y1], .026)
    scene.add(dots(new Float32Array(P), { sizes: new Float32Array(Z), size: 3.9, tint: '#3f66ff', core: '#cfdcff', gain: .95, twinkle: .25, stirred: .35 })) }
  { const P = []; for (let i = 0; i < 300; i++) P.push((rnd() - .5) * 8, (rnd() - .5) * 4.6, -2 + rnd() * 3.2); scene.add(dots(new Float32Array(P), { size: 3.6, tint: '#6f8cff', gain: .6, twinkle: .95, move: 's *= .4 + seed.y; p.y += sin(time * .20944 + seed.x * 30.) * .06;' })) }

  // ---- the points. Their places are two triangular grids, one turned against the other, as in the known constructions.
  const goal = []; for (const [cx, cy, turn, r] of [[.40, .10, .12, .80], [1.20, .40, .12 + .505, .66]]) for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) { const x = (a + b / 2) * UNIT, y = b * UNIT * Math.sqrt(3) / 2; if (Math.hypot(x * .92, y) > r) continue; const X = cx + x * Math.cos(turn) - y * Math.sin(turn), Y = cy + x * Math.sin(turn) + y * Math.cos(turn); if (goal.every(g => Math.hypot(g[0] - X, g[1] - Y) > .10)) goal.push([X, Y]) }
  const n = goal.length, pos = new Float32Array(n * 3), hue = new Float32Array(n), size = new Float32Array(n), lock = goal.map(() => 1.5 + rnd() * 20.5), wander = goal.map(() => [rnd() * 6.28, rnd() * 6.28, .10 + rnd() * .16, 1 + Math.floor(rnd() * 3), 1 + Math.floor(rnd() * 3)]), PAIRS = 420, lineP = new Float32Array(PAIRS * 6), glow = new Float32Array(PAIRS * 2)
  const points = dots(pos, { size: 9.5, sizes: size, tints: hue, tint: '#7f9dff', core: '#ffffff', gain: 1.45, twinkle: .18, stirred: 0 }); points.geometry.attributes.position = new THREE.BufferAttribute(pos, 3); points.geometry.attributes.hue = new THREE.BufferAttribute(hue, 1); points.geometry.attributes.scale = new THREE.BufferAttribute(size, 1); scene.add(points)
  const lines = wires(lineP, { tint: '#ff2622', gain: 1.1, glow, stirred: 0 }); lines.geometry.attributes.position = new THREE.BufferAttribute(lineP, 3); lines.geometry.attributes.glow = new THREE.BufferAttribute(glow, 1); scene.add(lines)
  // Dust of the same colours over his face, never still.
  { const m = 340, P = [], H = []; for (let i = 0; i < m; i++) { const a = rnd() * 6.28, r = rnd() ** .7; P.push(.95 + Math.cos(a) * r * .85, .16 + Math.sin(a) * r * .85, .75 + rnd() * .5); H.push(rnd() < .78 ? 1 : rnd() < .5 ? 2 : 0) } scene.add(dots(new Float32Array(P), { tints: new Float32Array(H), size: 4.9, tint: '#7f9dff', gain: .9, twinkle: .7, move: 's *= .35 + seed.y * .8; p.x += sin(time * .41888 + seed.x * 40.) * .035; p.y += cos(time * .62832 + seed.y * 40.) * .035;' })) }
  const plate = news(FINDS, 1.45, .72, { tall: 3.4, head: 32, body: 12.6, gain: 1.0 }); plate.position.set(1.90, -.72, FRONT); scene.add(plate)

  const mouse = new V3(9, 9, 9), plane = new THREE.Plane(new V3(0, 0, 1), -FRONT), hit = new V3(), heads = [new THREE.Sphere(new V3(-1.7, .2, 0), .95), new THREE.Sphere(new V3(2.0, .5, 0), .95)]; let shake = 0, jolt = 0, skip = 0
  const api = {
    scene, camera, grade: { glow: .58, lines: .1, grain: 1.05 }, look: new V3(.02, .16, 0), distance: 8.7, joined: 0,
    get jolt() { return jolt },
    update(t, k, dt) {
      const lean = .5 - .5 * Math.cos(t * Math.PI * 2 / 30), breath = Math.sin(t * Math.PI * 2 / 5); shake *= Math.exp(-dt * .9); jolt *= Math.exp(-dt * 5); api.stage = (Math.floor(t / 5) + skip) % 6
      her.at.position.set(-1.78 + lean * .06, -.42 + breath * .008, 0); her.at.rotation.set(0, Math.PI / 2 - .10, 0); her.at.rotation.z = .52 + lean * .03 + breath * .005
      him.at.position.set(1.98 - lean * .06, .22 - breath * .008, 0); him.at.rotation.set(0, -Math.PI / 2 + .16, 0); him.at.rotation.z = .24 + lean * .02
      const off = smooth(26.6, 28.4, t), free = [], W = Math.PI * 2 / 30
      for (let i = 0; i < n; i++) {
        const [a, b, r, fa, fb] = wander[i], s = smooth(lock[i], lock[i] + 1.1, t) * (1 - smooth(26.4 + (i % 17) * .08, 28.2 + (i % 17) * .08, t)) * (1 - Math.min(1, shake * (.6 + (i % 7) * .1))); let x = goal[i][0] + (1 - s) * Math.cos(a + t * W * fa) * r * 1.3, y = goal[i][1] + (1 - s) * Math.sin(b + t * W * fb) * r * 1.3
        const dx = x - mouse.x, dy = y - mouse.y, w = Math.exp(-(dx * dx + dy * dy) * 16); x += dx / (Math.hypot(dx, dy) + .02) * w * .13; y += dy / (Math.hypot(dx, dy) + .02) * w * .13; pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = FRONT
        const fresh = t > lock[i] && t < lock[i] + 2.6 && s > .05; hue[i] = fresh ? 2 : s > .97 ? 0 : 1; size[i] = (.55 + .25 * s) * (fresh ? 1.6 : 1) * (1 + k.kick * .25)
      }
      let q = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n && q < PAIRS; j++) { const dx = pos[i * 3] - pos[j * 3], dy = pos[i * 3 + 1] - pos[j * 3 + 1], e = Math.abs(Math.sqrt(dx * dx + dy * dy) / UNIT - 1); if (e > .03) continue; for (let m = 0; m < 3; m++) { lineP[q * 6 + m] = pos[i * 3 + m]; lineP[q * 6 + 3 + m] = pos[j * 3 + m] } glow[q * 2] = glow[q * 2 + 1] = 1 - e / .03; q++ } api.joined = q; for (; q < PAIRS; q++) glow[q * 2] = glow[q * 2 + 1] = 0
      for (const [o, names] of [[points, ['position', 'hue', 'scale']], [lines, ['position', 'glow']]]) for (const m of names) o.geometry.attributes[m].needsUpdate = true
      lines.set('gain', .62 + k.kick * .5 + shake * .2); rows.set('gain', 1.0 + k.kick * .3); plate.write(api.stage, t % 5 / 5)
      lamps.key.value.set(-.25, .10, .92); lamps.red.value.set(.36, .02, .42); lamps.redPower.value = .74 + k.kick * .25 + shake * .4; lamps.blue.value.set(.4, 3.4, -.6); lamps.bluePower.value = .62
    },
    point(ray) { if (ray && ray.ray.intersectPlane(plane, hit)) mouse.copy(hit); else mouse.set(9, 9, 9) },
    press(ray) { if (ray.intersectObject(plate).length) { skip = (skip + 1) % 6; return { what: 'find', sound: 'key' } } if (ray.ray.intersectPlane(plane, hit) && hit.x > -.45 && hit.x < 1.9 && Math.abs(hit.y - .15) < .9) { shake = 1; jolt = .5; return { what: 'points', sound: 'chime' } } if (ray.ray.intersectsSphere(heads[0])) return { what: 'her', sound: 'chime' }; return { what: 'air', sound: 'bell' } },
    hover(ray) { return !!ray.ray.intersectPlane(plane, hit) && (hit.x > -.45 && hit.x < 1.9 && Math.abs(hit.y - .15) < .9) },
    restart() { skip = 0 }, get skip() { return skip }, reset(from = 0) { skip = from; shake = jolt = 0; mouse.set(9, 9, 9) },
  }
  return api
}
