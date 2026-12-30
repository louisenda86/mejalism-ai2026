// The two people of the site. One in ink, with a jacket and short hair. One in light: rows of dots and long hair.
import * as THREE from '../vendor/three.module.js'
import { ink, hairInk, ribbons, dots } from './ink.js'
// Adds the person to `body`. The eyes are at y 7.4 and the face looks along z. cut: shader code that drops parts of the body.
export function person(kit, body, { hair = '#35140d', tone = {}, jacket = {}, collar = true, cut = '' } = {}) {
  const skin = kit.mesh('man.p', 'man.n', 'man.i', { grown: 'man.s' })
  body.add(new THREE.Mesh(skin, ink({ ...tone, attrs: 'attribute float grown; varying float vG;', move: 'vG = grown;', mask: `
    float lip = smoothstep(.10, .06, length((vL - vec3(0., 6.79, 1.27)) * vec3(.42, 1., .6))); vec3 m = mix(vec3(1.), vec3(1.25, .72, .66), lip * .7); m = mix(m, vec3(.10, .05, .045), smoothstep(.35, .75, vG)); g *= 1. - smoothstep(.2, .6, vG);
    float brow = smoothstep(.055, .03, abs(vL.y - 7.60 - .05 * sin((abs(vL.x) - .12) * 5.) + n * .16)) * smoothstep(.10, .16, abs(vL.x)) * smoothstep(.62, .50, abs(vL.x)) * step(.9, vL.z); m = mix(m, vec3(.12, .06, .05), brow * .9);` + cut })))
  // The jacket: the same shoulders, moved outward, with a standing collar.
  const coat = skin.clone(); { const p = coat.attributes.position, n = coat.attributes.normal; const keep = [], idx = coat.index.array; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = .10 + .05 * Math.sin(p.getX(i) * 5 + y * 3); p.setXYZ(i, p.getX(i) + n.getX(i) * k, y + n.getY(i) * k, p.getZ(i) + n.getZ(i) * k) } for (let i = 0; i < idx.length; i += 3) { const y = Math.max(p.getY(idx[i]), p.getY(idx[i + 1]), p.getY(idx[i + 2])); if (y < 6.16) keep.push(idx[i], idx[i + 1], idx[i + 2]) } coat.setIndex(keep) }
  const cloth = { deep: '#040305', shade: '#08070b', mid: '#5a4c68', light: '#9a84ac', hot: '#4d4a58', gloss: .08, mask: 'vec3 m = vec3(.20);' + cut, ...jacket }; body.add(new THREE.Mesh(coat, ink({ ...cloth, side: THREE.DoubleSide })))
  if (collar) { const P = [], N = [], I = [], n = 72, rows = 7; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + .30 + (Math.PI * 2 - .60) * i / n, open = Math.min(1, Math.min(i, n - i) / 9); for (let k = 0; k <= rows; k++) { const v = k / rows, flare = .74 + .10 * v + .06 * Math.sin(v * 3), x = Math.cos(a) * flare * 1.02, z = -Math.sin(a) * flare * .92 + .12, h = 5.98 + (v * .62 * (.45 + .55 * open)) + .20 * (z < 0 ? -z * .55 : -z * .4); P.push(x, h, z); N.push(Math.cos(a), .25, -Math.sin(a)); if (i && k) { const q = i * (rows + 1) + k; I.push(q, q - 1, q - rows - 1, q - 1, q - rows - 2, q - rows - 1) } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); body.add(new THREE.Mesh(g, ink({ ...cloth, side: THREE.DoubleSide }))) }
  body.add(new THREE.Mesh(ribbons(kit.get('man.hair'), kit.per('man.hair'), { width: .0095 }), hairInk(hair)))
}
export function contours(kit, rnd, more = {}) {
  const C = kit.get('her.c'), sizes = new Float32Array(C.length / 3), order = new Float32Array(C.length / 3), tag = kit.get('her.ct'); for (let i = 0; i < sizes.length; i++) { sizes[i] = .85 + (rnd() < .035 ? 1.3 : rnd() * .35); order[i] = Math.min(.999, Math.max(0, (8.5 - C[i * 3 + 1]) / 4 * .55 + rnd() * .45)) } return dots(C, { N: kit.get('her.cn'), size: 2.9, sizes, order, tint: '#4a70ff', gain: 1.25, move: 'a *= smoothstep(4.75, 6.3, p.y + sin(seed.y * 40.) * .35);', ...more })
}
export function longHair(kit, { move = '', ...more } = {}) {
  const H = kit.get('her.hair'), per = kit.per('her.hair'), n = H.length / 3, sizes = new Float32Array(n), order = new Float32Array(n), id = new Float32Array(n); for (let i = 0; i < n; i++) { const s = Math.floor(i / per), u = (i % per) / per; id[i] = u; sizes[i] = (.72 + .5 * ((s * 37) % 11) / 11) * (1 - .35 * u); order[i] = Math.min(.999, u * .7 + ((s * 7919) % 101) / 101 * .3) }
  return dots(H, { size: 3.5, sizes, order, tint: '#4a70ff', gain: 1.15, twinkle: .25, move: 'float u = seed.x; a *= mix(1.2, .22, smoothstep(.10, .55, u)); p.xz += vec2(sin(time * 1.257 + p.y * 2.2), cos(time * 1.047 + p.y * 1.7)) * .05 * u + vec2(0., wind) * .22 * u; a *= smoothstep(3.9, 5.4, p.y);' + move, ...more })
}
