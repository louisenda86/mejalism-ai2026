// Section one. A person and a hologram, eyes closed, held together by one red line, under the MEJALISM CORP monitor.
import * as THREE from '../vendor/three.module.js'
import { shared, smooth, seeded } from './shared.js'
import { people } from './people.js'
import { ink, hairInk, ribbons, dots, wires, veil, lamps } from './ink.js'
import { monitorWire, pedestalWire, heartWire } from './wire.js'
import { Screen } from './screen.js'

const HEART = new THREE.Vector3(0, .37, 0), LIPS = -.21, MONITOR = new THREE.Vector3(0, 2.13, -1.5)
export async function build() {
  const kit = await people(), organJson = await fetch('models/heart.json').then(r => r.json()), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(25, 16 / 9, .5, 60), rnd = seeded(5)
  // ---- the person, in ink
  const man = new THREE.Group(), body = new THREE.Group(); body.position.y = -7; man.add(body); scene.add(man)
  const skin = kit.mesh('man.p', 'man.n', 'man.i', { grown: 'man.s' })
  body.add(new THREE.Mesh(skin, ink({ attrs: 'attribute float grown; varying float vG;', move: 'vG = grown;', mask: `
    float lip = smoothstep(.10, .06, length((vL - vec3(0., 6.79, 1.27)) * vec3(.42, 1., .6))); vec3 m = mix(vec3(1.), vec3(1.25, .72, .66), lip * .7); m = mix(m, vec3(.10, .05, .045), smoothstep(.35, .75, vG)); g *= 1. - smoothstep(.2, .6, vG);
    float brow = smoothstep(.055, .03, abs(vL.y - 7.60 - .05 * sin((abs(vL.x) - .12) * 5.) + n * .16)) * smoothstep(.10, .16, abs(vL.x)) * smoothstep(.62, .50, abs(vL.x)) * step(.9, vL.z); m = mix(m, vec3(.12, .06, .05), brow * .9);` })))
  // The jacket: the same shoulders, moved outward, with a standing collar.
  const coat = skin.clone(); { const p = coat.attributes.position, n = coat.attributes.normal; const keep = [], idx = coat.index.array; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = .10 + .05 * Math.sin(p.getX(i) * 5 + y * 3); p.setXYZ(i, p.getX(i) + n.getX(i) * k, y + n.getY(i) * k, p.getZ(i) + n.getZ(i) * k) } for (let i = 0; i < idx.length; i += 3) { const y = Math.max(p.getY(idx[i]), p.getY(idx[i + 1]), p.getY(idx[i + 2])), r = Math.hypot(p.getX(idx[i]), p.getZ(idx[i])); if (y < 6.16 + .22 * smooth(.5, 1.1, r) * 0) keep.push(idx[i], idx[i + 1], idx[i + 2]) } coat.setIndex(keep) }
  const cloth = { deep: '#040305', shade: '#08070b', mid: '#5a4c68', light: '#9a84ac', hot: '#4d4a58', gloss: .08, mask: 'vec3 m = vec3(.20);' }; body.add(new THREE.Mesh(coat, ink({ ...cloth, side: THREE.DoubleSide })))
  { const P = [], N = [], I = [], n = 72, rows = 7; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + .30 + (Math.PI * 2 - .60) * i / n, open = Math.min(1, Math.min(i, n - i) / 9); for (let k = 0; k <= rows; k++) { const v = k / rows, flare = .74 + .10 * v + .06 * Math.sin(v * 3), x = Math.cos(a) * flare * 1.02, z = -Math.sin(a) * flare * .92 + .12, h = 5.98 + (v * .62 * (.45 + .55 * open)) + .20 * (z < 0 ? -z * .55 : -z * .4); P.push(x, h, z); N.push(Math.cos(a), .25, -Math.sin(a)); if (i && k) { const q = i * (rows + 1) + k; I.push(q, q - 1, q - rows - 1, q - 1, q - rows - 2, q - rows - 1) } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); body.add(new THREE.Mesh(g, ink({ ...cloth, side: THREE.DoubleSide }))) }
  body.add(new THREE.Mesh(ribbons(kit.get('man.hair'), kit.per('man.hair'), { width: .0095 }), hairInk('#35140d')))
  // A few constellation points on the hair, collar and jaw, as in the print.
  { const h = kit.get('man.hair'), per = kit.per('man.hair'), P = [], S = [], link = []; for (let i = 0; i < 46; i++) { const s = Math.floor(rnd() * h.length / 3 / per), k = (s * per + per - 1 - Math.floor(rnd() * 3)) * 3; P.push(h[k], h[k + 1], h[k + 2]); S.push(.6 + rnd() * 1.5) } for (const p of [[0, 7.98, 1.24], [0, 7.42, 1.34], [0, 7.07, 1.52], [0, 6.78, 1.30], [0, 6.42, 1.22], [.72, 6.66, .55], [.82, 6.44, .25], [.8, 6.5, -.3], [1.4, 6.0, 0], [2.0, 5.72, .1]]) { P.push(...p); S.push(1.5) } for (let i = 46; i < 55; i++) if (i !== 50) link.push(...P.slice(i * 3, i * 3 + 6)); const d = dots(new Float32Array(P), { size: 4.4, sizes: new Float32Array(S), tint: '#6f8cff', core: '#ffffff', gain: 1.5, twinkle: .8 }); body.add(d, wires(link, { gain: .16, tint: '#5b7bff' })) }
  // ---- the hologram, in light
  const her = new THREE.Group(), light = new THREE.Group(); light.position.y = -7; her.add(light); scene.add(her)
  const veilMat = veil('#1c38c0', .50); veilMat.uniforms.fadeAt.value = 4.7; light.add(new THREE.Mesh(kit.mesh('her.p', 'her.n', 'her.i'), veilMat))
  const fadeLow = 'a *= smoothstep(4.75, 6.3, p.y + sin(seed.y * 40.) * .35);'
  { const C = kit.get('her.c'), sizes = new Float32Array(C.length / 3), order = new Float32Array(C.length / 3), tag = kit.get('her.ct'); for (let i = 0; i < sizes.length; i++) { sizes[i] = .85 + (rnd() < .035 ? 1.3 : rnd() * .35); order[i] = Math.min(.999, Math.max(0, (8.5 - C[i * 3 + 1]) / 4 * .55 + rnd() * .45)) } light.face = dots(C, { N: kit.get('her.cn'), size: 2.9, sizes, order, tint: '#4a70ff', gain: 1.25, move: fadeLow }); light.add(light.face) }
  { const H = kit.get('her.hair'), per = kit.per('her.hair'), n = H.length / 3, sizes = new Float32Array(n), order = new Float32Array(n), id = new Float32Array(n); for (let i = 0; i < n; i++) { const s = Math.floor(i / per), u = (i % per) / per; id[i] = u; sizes[i] = (.72 + .5 * ((s * 37) % 11) / 11) * (1 - .35 * u); order[i] = Math.min(.999, u * .7 + ((s * 7919) % 101) / 101 * .3) }
    light.hair = dots(H, { size: 3.5, sizes, order, tint: '#4a70ff', gain: 1.15, twinkle: .25, move: 'float u = seed.x; a *= mix(1.2, .22, smoothstep(.10, .55, u)); p.xz += vec2(sin(time * 1.257 + p.y * 2.2), cos(time * 1.047 + p.y * 1.7)) * .05 * u + vec2(0., wind) * .22 * u; a *= smoothstep(3.9, 5.4, p.y);' }); light.add(light.hair) }
  { const E = kit.get('her.e'), p = kit.get('her.p'), n = kit.get('her.n'), P = new Float32Array(E.length * 3), N = new Float32Array(E.length * 3); for (let i = 0; i < E.length; i++) for (let k = 0; k < 3; k++) { P[i * 3 + k] = p[E[i] * 3 + k]; N[i * 3 + k] = n[E[i] * 3 + k] } light.net = wires(P, { N, gain: .20, tint: '#3c62ff', move: 'a *= smoothstep(4.6, 6.1, p.y) * smoothstep(7.3, 6.2, p.y);' }); light.add(light.net) }
  // Loose light that rises from the shoulders.
  { const P = []; for (let i = 0; i < 520; i++) P.push((rnd() - .5) * 4.6, 4.6 + rnd() * 3.4, (rnd() - .6) * 3.4); light.add(dots(new Float32Array(P), { size: 3.1, tint: '#3f66ff', gain: .8, move: 'float k = fract(seed.x * 7. + time / 30. * (1. + floor(seed.y * 3.))); p.y = 4.7 + k * 4.4; p.x += sin(k * 9. + seed.y * 30.) * .3; a *= sin(k * 3.1416) * .8; s *= .5 + seed.y * 1.2;' })) }

  // ---- the monitor
  const W = 2.42, H = 1.32, mon = new THREE.Group(), mw = monitorWire(W, H); mon.position.copy(MONITOR); scene.add(mon)
  const mWire = wires(mw.p, { gain: .40, glow: mw.glow, tint: '#3a60ff', beads: 90 }); mon.add(mWire, dots(new Float32Array(mw.nodes), { size: 3.6, tint: '#5f80ff', gain: 1.0, twinkle: .7 }))
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W + .5, H + .5), new THREE.MeshBasicMaterial({ color: 0x010206 })); back.position.z = -.24; mon.add(back)
  const screen = new Screen(W, H), glass = new THREE.Mesh(new THREE.PlaneGeometry(W, H), screen.material); glass.position.z = .01; mon.add(glass)
  // ---- the heart, the red cross and the plinth
  const heart = new THREE.Group(), hw = heartWire(.42); heart.position.copy(HEART); scene.add(heart)
  const hWire = wires(hw.P, { N: hw.N, glow: hw.G, gain: .62, tint: '#ff1a1c' }), hEdge = dots(new Float32Array(hw.edge), { size: 3.4, tint: '#ff2622', core: '#ff8a7a', gain: 1.1, twinkle: 0 }); heart.add(hWire, hEdge)
  const plinth = new THREE.Group(), pw = pedestalWire(); plinth.position.set(0, -1.84, 0); scene.add(plinth); plinth.add(wires(pw.p, { gain: .36, glow: pw.glow, tint: '#3a60ff', beads: 90 }), dots(new Float32Array(pw.nodes), { size: 3.4, tint: '#5f80ff', twinkle: .7 }))
  const og = new THREE.BufferGeometry(); og.setAttribute('position', new THREE.Float32BufferAttribute(organJson.p.map(v => v / 1000), 3)); og.setAttribute('normal', new THREE.Float32BufferAttribute(organJson.n.map(v => v / 100), 3)); og.setIndex(organJson.i)
  const organ = new THREE.Mesh(og, new THREE.ShaderMaterial({ uniforms: { heart: shared.heart, time: shared.time }, vertexShader: 'varying vec3 vN, vP, vL; uniform float heart; void main(){ vL = position; vec3 p = position * (1. + heart * .05 * smoothstep(.6, -.6, position.y)); vec4 w = modelMatrix * vec4(p, 1.); vP = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform float heart; varying vec3 vN, vP, vL; void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vP); float f = 1. - max(0., dot(N, V)), d = dot(N, normalize(vec3(-.4, .7, .6))); vec3 c = mix(vec3(.10, .002, .004), vec3(.40, .010, .012), smoothstep(-.12, .02, d)); c = mix(c, vec3(.72, .045, .035), smoothstep(.55, .62, d)); c += vec3(1.1, .06, .05) * pow(f, 2.6) * (.6 + heart * .7); vec2 g = abs(fract(vL.xy * 9.) - .5); c += vec3(.34, .012, .012) * smoothstep(.44, .5, max(g.x, g.y)); gl_FragColor = vec4(c * (.72 + heart * .35), 1.); }' })); organ.scale.setScalar(.31); organ.position.set(0, -.87, 0); scene.add(organ)
  const rule = (a, b, n) => { const P = []; for (let i = 0; i <= n; i++) P.push(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n); return P }
  const pulse = { along: { value: 0 } }, red = { tint: '#ff201e', core: '#ff9a8a', twinkle: 0, stirred: .7 }
  const across = dots(new Float32Array(rule([-1.42, LIPS, 0], [1.42, LIPS, 0], 66)), { ...red, size: 3.4, head: 'uniform float along;', extra: pulse, move: 'float d = abs(p.x) / 1.42; float hit = exp(-pow((d - along) * 9., 2.)); s *= 1. + hit * 1.6; a *= (.75 + hit * 1.2) * smoothstep(1.0, .86, d);' }); scene.add(across)
  const down = dots(new Float32Array([...rule([0, .76, -.1], [0, .98, -.9], 5), ...rule([0, -.06, 0], [0, -.40, 0], 10)]), { ...red, size: 3.2 }); scene.add(down)
  const beads = dots(new Float32Array([-1.0, LIPS, .01, -.42, LIPS, .01, 0, LIPS, .01, .42, LIPS, .01, 1.0, LIPS, .01]), { ...red, size: 26, gain: 1.0 }); scene.add(beads)
  // ---- the room: a shut blind with street light behind it, and dust in the air
  const blind = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 6), new THREE.ShaderMaterial({ uniforms: { time: shared.time }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 vUv; void main(){ float r = fract(vUv.y * 34.), s = smoothstep(.0, .18, r) * smoothstep(1., .42, r); float x = vUv.x; float a = smoothstep(0., .03, x) * smoothstep(1., .97, x) * (.35 + .65 * smoothstep(.95, .1, x)) * smoothstep(0., .5, vUv.y) * smoothstep(1., .8, vUv.y); float cord = smoothstep(.004, .002, abs(x - .22)) + smoothstep(.004, .002, abs(x - .74)); gl_FragColor = vec4(mix(vec3(.050, .036, .026), vec3(.012, .013, .030), smoothstep(.2, .9, x)) * s * a * 1.25 * (1. - cord * .8), 1.); }' })); blind.position.set(-4.3, 1.2, -5); scene.add(blind)
  { const P = []; for (let i = 0; i < 420; i++) P.push((rnd() - .5) * 13, (rnd() - .5) * 7 + .5, -4.5 + rnd() * 6); scene.add(dots(new Float32Array(P), { size: 2.0, tint: '#7088e8', gain: .34, twinkle: .9, stirred: .5, move: 's *= .4 + seed.y * .9;' })) }

  const rays = new THREE.Raycaster(), probe = [[heart, .62, 'heart'], [organ, .45, 'organ']], ball = new THREE.Sphere(), box = new THREE.Mesh(new THREE.PlaneGeometry(W + 1.3, H + .9)); box.position.copy(MONITOR); box.updateMatrixWorld()
  let thump = 0, skip = 0, jolt = 0; const heads = [new THREE.Sphere(new THREE.Vector3(-2.35, .45, 0), 1.0), new THREE.Sphere(new THREE.Vector3(2.35, .45, 0), 1.05)]
  const api = {
    scene, camera, grade: { glow: .60, lines: 0, grain: 1.0 }, look: new THREE.Vector3(0, .50, 0), distance: 11.0, month: 0,
    get jolt() { return jolt },
    update(t, k, dt) {
      const year = ((t / 30 * 12 + skip) % 12 + 12) % 12, m = Math.floor(year), breath = Math.sin(t * Math.PI * 2 / 5), lean = .5 - .5 * Math.cos(t * Math.PI * 2 / 30); thump *= Math.exp(-dt * 3.2); jolt = Math.max(jolt * Math.exp(-dt * 5), 0); api.month = m; screen.draw(m, year - m); screen.material.uniforms.jolt.value = Math.max(jolt, (year - m) < .07 ? 1 : 0)
      man.position.set(-2.52 + lean * .10, breath * .012, 0); man.rotation.set(0, Math.PI / 2 - .20, -.05 - lean * .03 + breath * .006, 'YXZ'); her.position.set(2.52 - lean * .10, -.02 - breath * .014, 0); her.rotation.set(0, -Math.PI / 2 + .20, .05 + lean * .03 + breath * .006, 'YXZ')
      const beat = k.heart * .075 + thump * .20; heart.scale.setScalar(1 + beat); heart.rotation.y = Math.sin(t * Math.PI * 2 / 15) * .30; hWire.set('gain', .48 + k.heart * .30 + thump * .5); beads.set('size', 24 + k.heart * 9 + thump * 12); pulse.along.value = (k.beat % 1) * 1.25; organ.rotation.y = .3 + Math.sin(t * Math.PI * 2 / 10) * .45; organ.scale.setScalar(.31 + thump * .03)
      // The hologram resolves as the year goes on, and lets go at the very end.
      const r = smooth(0, 1, Math.min(1, t / 21)) * .78 + .22, gone = smooth(28.4, 29.9, t) + (1 - smooth(0, 1.3, t)); light.face.set('reveal', r); light.hair.set('reveal', .10 + r * .90); light.net.set('reveal', .35 + r * .65); for (const o of [light.face, light.hair]) o.set('burst', gone * .9); light.net.set('burst', gone * .6); veilMat.uniforms.gain.value = (.18 + r * .34) * (1 - gone * .6)
      lamps.red.value.copy(HEART).setZ(.55); lamps.redPower.value = .92 + k.heart * .30 + thump * .5; lamps.blue.value.set(-.2, 3.4, -2.2); lamps.bluePower.value = 1 + (r - .6) * .3; lamps.key.value.set(-.35, .75, .42)
    },
    press(ray) {
      for (const [o, r, name] of probe) { ball.set(o.position, r); if (ray.ray.intersectsSphere(ball)) { thump = 1; return { what: name, sound: 'thump' } } }
      if (ray.intersectObject(box).length) { skip = (skip + 1) % 12; jolt = 1; return { what: 'monitor', sound: 'key' } }
      if (ray.ray.intersectsSphere(heads[1])) return { what: 'her', sound: 'chime' }; if (ray.ray.intersectsSphere(heads[0])) { thump = .6; return { what: 'man', sound: 'thump' } } return { what: 'air', sound: 'bell' }
    },
    hover(ray) { for (const [o, r] of probe) { ball.set(o.position, r); if (ray.ray.intersectsSphere(ball)) return true } return ray.intersectObject(box).length > 0 },
    restart() { skip = 0 },
    // Back to a known state, so the same film can be made again. `from` is a month skipped to by hand.
    get skip() { return skip }, reset(from = 0) { skip = from; thump = jolt = 0 },
  }
  return api
}
