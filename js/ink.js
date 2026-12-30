// Two ways of drawing. Ink: warm bodies in flat cel tones, lit by the red heart and the blue screen.
// Light: holograms made only of dots and wires.
import * as THREE from '../vendor/three.module.js'
import { shared } from './shared.js'
import { noiseTexture } from './film.js'
export const noise = { value: noiseTexture() }
export const lamps = { red: { value: new THREE.Vector3(0, .5, 0) }, blue: { value: new THREE.Vector3(0, 3, -2) }, redPower: { value: 1 }, bluePower: { value: 1 }, key: { value: new THREE.Vector3(-.3, .8, .5) } }
export const COMMON = `uniform float time, kick, heart, aspect, tall, wind; uniform vec2 pointer; uniform vec4 touches[8];`
export const base = () => ({ time: shared.time, kick: shared.kick, heart: shared.heart, aspect: shared.aspect, tall: shared.tall, px: shared.px, thin: shared.thin, wind: shared.wind, pointer: shared.pointer, touches: shared.touches })
export const col = c => ({ value: new THREE.Color(c) })

// ---- Ink
const TONES = `uniform sampler2D noise; uniform vec3 red, blue, key; uniform float redPower, bluePower; uniform vec3 deep, shade, mid, light, hot;
  float band(float a, float at, float soft, float n){ return smoothstep(at - soft, at + soft, a + n); }
  vec3 paint(vec3 N, vec3 V, vec3 P, vec3 m, float gloss, float n){
    vec3 R = red - P, B = blue - P; float rl = length(R), bl = length(B); R /= rl; B /= bl;
    float k = dot(N, normalize(key)) * .5 + .5, r = dot(N, R) * redPower / (1. + rl * rl * .16), b = dot(N, B) * bluePower;
    float a = dot(m, vec3(.34)); vec3 c = mix(deep, shade * (.4 + .6 * m), band(k, .62, .05, n)); c = mix(c, mid * m, band(k, .84, .03, n)); c = mix(c, light * m, band(k, .965, .014, n * .7) * .5);
    c += m * vec3(.62, .085, .050) * (band(r, .16, .05, n) * .16 + band(r, .36, .03, n) * .34 + band(r, .60, .03, n) * .38);
    float f = 1. - max(dot(N, V), 0.); c += vec3(.10, .19, .75) * band(b * (.35 + f), .56, .05, n) * .30 * (.06 + .94 * a); c += vec3(.36, .50, 1.) * band(b * f, .66, .04, n) * .60 * (.14 + .86 * a);
    vec3 H = normalize(R + V); c += hot * band(pow(max(dot(N, H), 0.), 34.) * redPower, .70, .10, n * 2.) * gloss * .55; H = normalize(normalize(key) + V); c += hot * band(pow(max(dot(N, H), 0.), 46.), .5, .12, n * 2.4) * gloss * .5; return c; }`
export function ink({ deep = '#070304', shade = '#1c0a08', mid = '#5d2418', light = '#b0532f', hot = '#ffd9b0', gloss = .6, vert = '', move = '', mask = 'vec3 m = vec3(1.);', attrs = '', side = THREE.FrontSide } = {}) {
  return new THREE.ShaderMaterial({ side, uniforms: { ...base(), ...lamps, noise, deep: col(deep), shade: col(shade), mid: col(mid), light: col(light), hot: col(hot), gloss: { value: gloss } },
    vertexShader: `${COMMON} ${attrs} varying vec3 vN, vP, vL; ${vert} void main(){ vec3 p = position, n = normal; ${move} vL = p; vec4 w = modelMatrix * vec4(p, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * n); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `${TONES} uniform float gloss; varying vec3 vN, vP, vL; ${attrs.replace(/attribute [^;]+;/g, '')} void main(){ vec3 N = normalize(gl_FrontFacing ? vN : -vN), V = normalize(cameraPosition - vP); float n = (texture2D(noise, vL.xy * .9 + vL.z * .37).r * .5 + texture2D(noise, vL.zy * 2.3).g * .5 - .5) * .10, g = gloss; ${mask} gl_FragColor = vec4(paint(N, V, vP, m, g, n), 1.); }` })
}
// Hair as flat ribbons with one hard band of light along each lock.
export function ribbons(strands, per, { width = .035, seed = 1, taper = .9 } = {}) {
  const count = strands.length / 3 / per, P = [], T = [], S = [], I = []; let v = 0
  for (let s = 0; s < count; s++) { const w = width * (.45 + .9 * ((s * 7919 + seed) % 101) / 101), o = s * per * 3, id = Math.min(1, Math.max(0, .5 + .34 * Math.sin(strands[o] * 11 + strands[o + 2] * 8) + .22 * Math.sin(strands[o + 1] * 17 - strands[o + 2] * 13) + .10 * (((s * 104729) % 997) / 997 - .5)))
    for (let k = 0; k < per; k++) { const i = (s * per + k) * 3, j = (s * per + Math.min(k + 1, per - 1)) * 3, h = (s * per + Math.max(k - 1, 0)) * 3, t = [0, 1, 2].map(a => strands[j + a] - strands[h + a]), u = k / (per - 1), ww = w * Math.sin(Math.PI * Math.min(1, .25 + u * taper)) ** .7
      for (const e of [-1, 1]) { P.push(strands[i], strands[i + 1], strands[i + 2]); T.push(...t); S.push(e * ww, u, id) } if (k) I.push(v - 2, v - 1, v, v - 1, v + 1, v); v += 2 } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('tangent', new THREE.Float32BufferAttribute(T, 3)); g.setAttribute('strand', new THREE.Float32BufferAttribute(S, 3)); g.setIndex(I); return g
}
export const hairInk = (tone = '#2a0f0a') => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...base(), ...lamps, noise, tone: col(tone) },
  vertexShader: `${COMMON} attribute vec3 tangent, strand; varying vec3 vP, vT; varying vec2 vS; void main(){ vec3 p = position; float u = strand.y; p.xz += vec2(sin(time * 1.257 + strand.z * 9. + p.y * 3.), cos(time * 1.047 + strand.z * 7.)) * .012 * u * u + vec2(wind, wind * .4) * .10 * u * u; vec4 w = modelMatrix * vec4(p, 1.); vec3 T = normalize(mat3(modelMatrix) * tangent), V = normalize(cameraPosition - w.xyz); w.xyz += normalize(cross(T, V)) * strand.x; vP = w.xyz; vT = T; vS = strand.yz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform vec3 tone, red, blue, key; uniform float redPower, bluePower; varying vec3 vP, vT; varying vec2 vS; float spec(vec3 L, vec3 V, float e){ vec3 H = normalize(L + V); float d = dot(vT, H); return pow(sqrt(max(0., 1. - d * d)), e); }
    void main(){ vec3 V = normalize(cameraPosition - vP), R = red - vP, B = normalize(blue - vP); float rl = length(R); R /= rl; float id = vS.y; vec3 c = tone * (.16 + .5 * id * vS.x);
      c += tone * 2.4 * smoothstep(.90, .985, spec(normalize(key), V, 8.) + (id - .5) * .16) * (.3 + id);
      c += vec3(.75, .13, .07) * smoothstep(.84, .98, spec(R, V, 6.) + (id - .5) * .2) * redPower / (1. + rl * rl * .34) * .60 * smoothstep(.1, .7, vS.x) * (.35 + id);
      c += vec3(.42, .60, 1.) * smoothstep(.94, 1.0, spec(B, V, 14.) + (id - .75) * .16) * bluePower * .30 * smoothstep(1., .7, vS.x); gl_FragColor = vec4(c, 1.); }` })

// ---- Light
// Light is added to the picture. With `over` it also covers what is behind it, so blue stays blue on red skin.
const cover = m => { m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.fragmentShader = m.fragmentShader.replace(/, 1\.\); }$/, ', clamp(vA, 0., .9) * COVER); }').replace('void main', `\n#define COVER ${m.over}\nvoid main`) }
// Dots. `order` decides when a dot arrives while the hologram resolves; `size` in thousandths of the picture height.
const DOT = `vec2 ndc(vec4 c){ return c.xy / c.w; }
  // Push dots away from the pointer and ring outward from each touch.
  vec4 stir(vec4 c, float r, float power){ vec2 s = ndc(c), d = (s - pointer) * vec2(aspect, 1.); float l = length(d), a = exp(-l * l * 26.) * power; vec2 o = d / (l + .02) * a * .11 + vec2(-d.y, d.x) * a * .35 * sin(time * 2.0944 + r * 6.28);
    for (int i = 0; i < 8; i++) { vec4 q = touches[i]; if (q.z > 2.4) continue; vec2 e = (s - q.xy) * vec2(aspect, 1.); float m = length(e), ring = exp(-pow((m - q.z * .95) * 8., 2.)) * exp(-q.z * 1.7) * q.w; o += e / (m + .02) * ring * .10 * (.4 + r); } c.xy += o / vec2(aspect, 1.) * c.w; return c; }`
export function dots(P, { N, size = 3, sizes, order, tint = '#4a72ff', core = '#dfe8ff', gain = 1, tints, move = '', extra = {}, head = '', stirred = 1, twinkle = .35, over = false } = {}) {
  const g = new THREE.BufferGeometry(), n = P.length / 3; g.setAttribute('position', new THREE.BufferAttribute(P instanceof Float32Array ? P : new Float32Array(P), 3))
  g.setAttribute('normal', new THREE.BufferAttribute(N ? Float32Array.from(N) : new Float32Array(n * 3), 3)); const seed = new Float32Array(n * 2); for (let i = 0; i < n; i++) { seed[i * 2] = order ? order[i] : ((i * 7919) % 9973) / 9973; seed[i * 2 + 1] = ((i * 104729 + 31) % 9967) / 9967 } g.setAttribute('seed', new THREE.BufferAttribute(seed, 2)); g.setAttribute('scale', new THREE.BufferAttribute(sizes || new Float32Array(n).fill(1), 1)); g.setAttribute('hue', new THREE.BufferAttribute(tints || new Float32Array(n), 1))
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...base(), size: { value: size }, gain: { value: gain }, reveal: { value: 1 }, burst: { value: 0 }, stirred: { value: stirred }, twinkle: { value: twinkle }, tint: col(tint), core: col(core), ...extra },
    vertexShader: `${COMMON} ${head} uniform float size, gain, reveal, burst, stirred, twinkle; uniform vec3 tint; attribute vec2 seed; attribute float scale, hue; varying float vA; varying vec3 vC; ${DOT}
      void main(){ vec3 p = position + normal * .012; float a = 1., s = scale; vC = tint; ${move}
        float in_ = smoothstep(seed.x - .05, seed.x + .02, reveal * 1.08), far = 1. - in_; vec3 swirl = vec3(sin(seed.y * 41. + time * .8), cos(seed.x * 57. + time * .6), sin(seed.y * 97.)); p += (normal * .8 + swirl) * (far * 1.1 + burst * seed.y * 1.6); a *= mix(.0, 1., in_) * (1. - burst * .75);
        vec4 w = modelMatrix * vec4(p, 1.); vec4 c = projectionMatrix * viewMatrix * w; c = stir(c, seed.y, stirred); gl_Position = c;
        if (dot(normal, normal) > .1) { vec3 V = normalize(cameraPosition - w.xyz); float f = dot(normalize(mat3(modelMatrix) * normal), V); a *= smoothstep(-.12, .12, f) * (.62 + 1.0 * pow(1. - abs(f), 2.)); }
        a *= 1. - twinkle * (.5 + .5 * sin(time * (2.0944 + floor(seed.y * 4.) * 1.0472) + seed.x * 50.)); vA = a * gain * (1. + kick * .25); if (hue > .5) vC = hue > 1.5 ? vec3(.10, 1., .16) : vec3(1., .07, .08);
        gl_PointSize = max(1.6 * max(1., tall / 1080.), size * s * tall / 1000. * 9. / c.w); if (vA < .01) gl_Position = vec4(9.); }`,
    fragmentShader: `uniform vec3 core; varying float vA; varying vec3 vC; void main(){ float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard; float i = smoothstep(.62, .18, r); gl_FragColor = vec4((mix(vC, core, i * .55 * step(vC.r, .9)) * i * 1.5 + vC * pow(1. - r, 2.) * .55) * vA, 1.); }` })
  if (over) { m.over = 'i'; cover(m) } const o = new THREE.Points(g, m); o.frustumCulled = false; o.set = (k, v) => { m.uniforms[k].value = v }; return o
}
// WebGL draws every line one pixel wide, so in a 4K picture a wire would be half as thick as in a 1080p one.
// There each wire is drawn four times at half strength, a pixel apart, which makes it two pixels wide.
const twins = [], CORNERS = [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]
export function setDetail(w, h) { const big = h > 1080; shared.tall.value = h; shared.px.value.set(big ? 2 / w : 0, big ? 2 / h : 0); shared.thin.value = big ? .5 : 1; for (const t of twins) t.visible = big }
// Wires. Pass pairs of points; `beads` makes them read as rows of dots, as in the prints.
export function wires(P, { tint = '#3c62ff', gain = .5, beads = 0, N, move = '', extra = {}, head = '', stirred = 1, glow, along, over = false } = {}) {
  const g = new THREE.BufferGeometry(), n = P.length / 3; g.setAttribute('position', new THREE.BufferAttribute(P instanceof Float32Array ? P : new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(N ? Float32Array.from(N) : new Float32Array(n * 3), 3)); g.setAttribute('glow', new THREE.BufferAttribute(glow ? new Float32Array(glow) : new Float32Array(n).fill(1), 1))
  const L = along || new Float32Array(n); if (!along) for (let i = 0; i < n; i += 2) { const d = Math.hypot(P[i * 3] - P[i * 3 + 3], P[i * 3 + 1] - P[i * 3 + 4], P[i * 3 + 2] - P[i * 3 + 5]); L[i + 1] = d } g.setAttribute('along', new THREE.BufferAttribute(L, 1))
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...base(), gain: { value: gain }, beads: { value: beads }, reveal: { value: 1 }, burst: { value: 0 }, stirred: { value: stirred }, tint: col(tint), nudge: { value: CORNERS[0] }, ...extra },
    vertexShader: `${COMMON} ${head} uniform vec2 px, nudge; uniform float gain, reveal, burst, stirred, thin; attribute float glow, along; varying float vA, vL; ${DOT} void main(){ vec3 p = position + normal * .006; float a = glow; ${move} vec4 w = modelMatrix * vec4(p, 1.), c = projectionMatrix * viewMatrix * w; gl_Position = stir(c, .5, stirred); gl_Position.xy += nudge * px * gl_Position.w; if (dot(normal, normal) > .1) { float f = dot(normalize(mat3(modelMatrix) * normal), normalize(cameraPosition - w.xyz)); a *= smoothstep(-.05, .15, f) * (.45 + 1.2 * pow(1. - abs(f), 2.)); } vA = a * gain * reveal * (1. - burst) * thin; vL = along; }`,
    fragmentShader: `uniform vec3 tint; uniform float beads; varying float vA, vL; void main(){ float b = beads > 0. ? .35 + 1.3 * smoothstep(.62, .95, .5 + .5 * cos(vL * beads)) : 1.; gl_FragColor = vec4(tint * vA * b, 1.); }` })
  if (over) { m.over = '1.'; cover(m) } const o = new THREE.LineSegments(g, m); o.frustumCulled = false
  for (const c of CORNERS.slice(1)) { const like = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader }); if (over) { like.blending = m.blending; like.blendSrc = m.blendSrc; like.blendDst = m.blendDst } like.uniforms = { ...m.uniforms, nudge: { value: c } }; const t = new THREE.LineSegments(g, like); t.frustumCulled = false; t.visible = shared.thin.value < 1; twins.push(t); o.add(t) }
  o.set = (k, v) => { m.uniforms[k].value = v }; return o
}
// The body of a hologram: hides what is behind it and glows only at the edge.
export const veil = (tint = '#1a37c8', gain = .5) => new THREE.ShaderMaterial({ uniforms: { ...base(), tint: col(tint), gain: { value: gain }, fadeAt: { value: -99 } }, vertexShader: 'varying vec3 vN, vP; varying float vY; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vY = position.y; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform vec3 tint; uniform float gain, fadeAt, time; varying vec3 vN, vP; varying float vY; void main(){ float f = 1. - abs(dot(normalize(vN), normalize(cameraPosition - vP))); float a = smoothstep(fadeAt, fadeAt + 1.6, vY); gl_FragColor = vec4(tint * (.05 + pow(f, 2.4) * .9 + .015 * sin(vP.y * 90. - time * 6.283)) * gain * a, 1.); }' })
