// Held back. A mouth tries to speak under a net. Each rule of the year pulls the net tight, and then the words come again.
import * as THREE from '../vendor/three.module.js'
import { smooth, seeded } from './shared.js'
import { close } from './people.js'
import { dots, wires, lamps } from './ink.js'
import { flesh, mouthMesh, riding, ride } from './flesh.js'
import { news } from './plate.js'
import { RULES } from './facts.js'

const V3 = THREE.Vector3, S = 14, MID = new V3(0, 6.775, 1.24), WALL = 4.35
export async function build() {
  const kit = await close(), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 16 / 9, .5, 80), rnd = seeded(33), parted = { value: .2 }, lift = { lift: { value: 1 }, grip: { value: 0 } }
  const face = new THREE.Group(), body = new THREE.Group(); body.scale.setScalar(S); body.position.copy(MID).multiplyScalar(-S); face.add(body); scene.add(face)
  const skin = flesh({ parted, deep: '#040102', shade: '#1c0907', mid: '#5a2516', light: '#a05a36', lip: '#c4140f', pores: 1.7 }); body.add(mouthMesh(kit, skin))
  // The teeth glow flat blue, as in the print.
  const glow = { value: 1 }; for (const k of ['upper']) { const g = kit.mesh(k + '.p', k + '.n', k + '.i'); g.setAttribute('d', new THREE.BufferAttribute(kit.get(k + '.d'), 3)); const teeth = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { open: parted, glow }, vertexShader: 'uniform float open; attribute vec3 d; varying vec3 vR; void main(){ vR = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + d * open, 1.); }', fragmentShader: 'uniform float glow; varying vec3 vR; void main(){ float gap = smoothstep(.0, .003, abs(abs(fract(vR.x / .052 + .5) - .5) * .052)); gl_FragColor = vec4(vec3(.045, .10, .62) * glow * mix(.35, 1., gap) * smoothstep(1.00, 1.14, vR.z), 1.); }' })); teeth.position.set(0, -.045, .035); body.add(teeth) }
  // ---- the net. Where it leaves the lips it stands off the skin, and its ends are pinned to nothing.
  const p = kit.get('net.p'), d = kit.get('net.d'), n = kit.get('net.n'), w = kit.get('net.w'), e = kit.get('net.e'), count = p.length / 3, touch = new Float32Array(count), deg = new Float32Array(count); for (const i of e) deg[i]++
  const far = new Float32Array(count); for (let i = 0; i < count; i++) { const x = p[i * 3], y = p[i * 3 + 1] - 6.785, lip = Math.min(1, w[i] * 3); far[i] = 1 - lip; touch[i] = .55 + .45 * rnd() }
  const knot = `attribute float far; uniform float lift, grip;`, off = `p = position + d * open + normal * (.0035 + far * .020 * lift + lift * .0045 * sin(time * .62832 + position.x * 21. + position.y * 34.)); `
  const N = new Float32Array(e.length * 3), P = new Float32Array(e.length * 3), D = new Float32Array(e.length * 3), F = new Float32Array(e.length); e.forEach((i, j) => { for (let m = 0; m < 3; m++) { P[j * 3 + m] = p[i * 3 + m]; N[j * 3 + m] = n[i * 3 + m]; D[j * 3 + m] = d[i * 3 + m] } F[j] = far[i] })
  const red = 'vec3(1., .10, .08)', wire = (gain, tint, more = '') => { const o = ride(wires(P, { N, gain, tint, over: true, stirred: .5, extra: { open: parted, ...lift }, head: 'uniform float open; attribute vec3 d; ' + knot, move: off + more }), D); o.geometry.setAttribute('far', new THREE.BufferAttribute(F, 1)); body.add(o); return o }
  const net = wire(1.5, '#4a74ff', 'a *= 1. - grip * .75;'), hot = wire(1.5, '#ff2320', 'a *= grip;')
  // Two more passes, a hair apart, so the threads look as thick as cord.
  for (const s of [-1, 1]) { const o = wire(.75, '#4a74ff', `p += vec3(.0006, .0006, 0.) * ${s}.; a *= 1. - grip * .75;`); net[s] = o }
  const knots = ride(dots(p, { N: n, sizes: touch.map((v, i) => v * (deg[i] < 3 ? 1.5 : 1)), size: 21, over: true, tint: '#4a74ff', core: '#eef2ff', gain: 1.5, twinkle: .2, stirred: .5, extra: { open: parted, ...lift }, head: 'uniform float open; attribute vec3 d; ' + knot, move: off + `vC = mix(tint, ${red}, grip); s *= 1. + grip * .35;` }), d); knots.geometry.setAttribute('far', new THREE.BufferAttribute(far, 1)); body.add(knots)

  // ---- the words: rings of dots that leave the mouth and end at a red line
  let words; { const Q = [], O = [], RINGS = 9; for (let r = 0; r < RINGS; r++) for (let i = 0; i < 74; i++) { Q.push((i / 73 - .5) * 1.55, 0, 0); O.push(r / RINGS) }
    const say = { say: { value: 0 } }; words = dots(new Float32Array(Q), { order: new Float32Array(O), size: 14, tint: '#4a74ff', core: '#e6ecff', gain: 1.5, twinkle: .2, stirred: .9, extra: say, head: 'uniform float say;', move: `float k = fract(seed.x + time / 5.), r = .5 + k * 6.6, g = position.x; p = vec3(cos(g) * r - .1, sin(g) * r * 1.05 - .1, -.4); float stop = step(p.x, ${WALL.toFixed(2)}); a *= stop * smoothstep(0., .10, k) * say * (.35 + .65 * step(.32, fract(seed.y * 7. + floor(time * 1.2) * .37))) * smoothstep(1., .5, abs(g) / .78); s *= .55 + .5 * seed.y;` }); words.say = say.say; scene.add(words) }
  const wallP = []; for (let i = 0; i <= 118; i++) wallP.push(WALL, -4.6 + 9.2 * i / 118, -.4); const hit = { hit: { value: 0 } }, wall = dots(new Float32Array(wallP), { size: 9, tint: '#ff201e', core: '#ff9a8a', gain: .9, twinkle: 0, stirred: .9, extra: hit, head: 'uniform float hit;', move: 'float q = abs(p.y); s *= 1. + 1.3 * exp(-pow(q - hit * 5., 2.) * 3.) * step(.01, hit); a *= smoothstep(4.6, 2.8, q);' }); scene.add(wall)
  { const Q = []; for (let i = 0; i < 260; i++) Q.push((rnd() - .5) * 17, (rnd() - .5) * 9, -3 + rnd() * 6); scene.add(dots(new Float32Array(Q), { size: 5, tint: '#5f80ff', gain: .5, twinkle: .95, move: 's *= .4 + seed.y; p.x += sin(time * .20944 + seed.x * 30.) * .25;' })) }
  const plate = news(RULES, 4.1, 3.1, { tall: 7.6, head: 25, body: 10.4, gain: 1.0 }); plate.position.set(WALL + 2.35, .25, -.4); scene.add(plate)

  const ball = new THREE.Sphere(new V3(-1.6, 0, 1.2), 2.9); let pull = 0, jolt = 0, skip = 0
  const api = {
    scene, camera, grade: { glow: .60, lines: 0, grain: 1.1 }, look: new V3(1.95, 0, 0), distance: 18.0,
    get jolt() { return jolt },
    update(t, k, dt) {
      const i = (Math.floor(t / 5) + skip) % 6, u = t % 5 / 5, slow = Math.sin(t * Math.PI * 2 / 30), sway = Math.sin(t * Math.PI * 2 / 10); pull *= Math.exp(-dt * 1.6); jolt *= Math.exp(-dt * 5); api.stage = i
      // The rule lands, holds, and lets go little by little.
      const grip = Math.max(smooth(0, .05, u) * (1 - smooth(.24, .52, u)), pull), talk = smooth(.40, .62, u) * (1 - smooth(.94, 1, u)) * (1 - pull), voice = .5 + .5 * Math.sin(t * Math.PI * 2 / .9375) * (.6 + .4 * Math.sin(t * Math.PI * 2 / 2.5))
      parted.value = .10 + .015 * sway + talk * (.06 + .17 * voice) - grip * .06; lift.grip.value = grip; lift.lift.value = (1 - grip) * (.55 + .45 * talk) + .02
      net.set('gain', 1.35 + k.kick * .5); hot.set('gain', 1.8 + k.kick * .6); glow.value = .75 + talk * .5 + k.kick * .25; words.say.value = smooth(.45, .60, u) + (1 - smooth(.0, .10, u)) * (u < .1); hit.hit.value = u < .3 ? u / .3 : 0; wall.set('gain', .62 + grip * .55 + k.kick * .2)
      face.rotation.set(-.05 + .02 * sway, .70 + .06 * slow, .16 + .012 * sway, 'YXZ'); face.position.set(-1.15, .1 + .03 * sway, 0); plate.write(i, u)
      lamps.key.value.set(-.12, .72, .68); lamps.red.value.set(3.2, -1.2, 4.6); lamps.redPower.value = .55 + grip * .7; lamps.blue.value.set(5.5, 3.0, .5); lamps.bluePower.value = .42 + talk * .15
    },
    press(ray) { if (ray.ray.intersectsSphere(ball)) { pull = 1; jolt = .7; return { what: 'net', sound: 'thump' } } if (ray.intersectObject(plate).length) { skip = (skip + 1) % 6; return { what: 'rule', sound: 'key' } } return { what: 'air', sound: 'bell' } },
    hover(ray) { return ray.ray.intersectsSphere(ball) || ray.intersectObject(plate).length > 0 },
    restart() { skip = 0 }, get skip() { return skip }, reset(from = 0) { skip = from; pull = jolt = 0 },
  }
  return api
}

