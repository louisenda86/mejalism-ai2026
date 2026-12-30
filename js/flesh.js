// Skin seen from very near. Flat tones broken up by pores, and lips with creases and a wet shine.
// One mesh holds two poses: shut in `position`, open in `position + open * d`.
import * as THREE from '../vendor/three.module.js'
import { base, col, lamps, noise, COMMON } from './ink.js'
export const flesh = ({ deep = '#060203', shade = '#2a0f0a', mid = '#7c3a22', light = '#c8794c', lip = '#b3120f', wet = '#ffe2c4', parted, pores = 1, extra = {} } = {}) => new THREE.ShaderMaterial({ side: THREE.DoubleSide,
  uniforms: { ...base(), ...lamps, noise, open: parted, deep: col(deep), shade: col(shade), mid: col(mid), light: col(light), lip: col(lip), wet: col(wet), dim: { value: 1 }, pores: { value: pores }, ...extra },
  vertexShader: `${COMMON} uniform float open; attribute vec3 d, m; attribute float a; varying vec3 vN, vP, vR; varying float vA; void main(){ vA = a; vec3 p = position + d * open; vR = position; vec4 w = modelMatrix * vec4(p, 1.); vP = w.xyz; vN = mat3(modelMatrix) * normalize(mix(normal, m, open)); gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform sampler2D noise; uniform vec3 red, blue, key, deep, shade, mid, light, lip, wet; uniform float redPower, bluePower, dim, open, pores; varying vec3 vN, vP, vR; varying float vA;
    float band(float a, float at, float soft){ return smoothstep(at - soft, at + soft, a); }
    // Skin is read from the front, or from the side where it turns away.
    vec4 grain(float s, vec3 w){ return texture2D(noise, vR.xy * s) * w.z + texture2D(noise, vR.zy * s + .37) * (1. - w.z); }
    void main(){
      vec3 N = normalize(gl_FrontFacing ? vN : -vN), V = normalize(cameraPosition - vP); vec3 dx = dFdx(vR), dy = dFdy(vR), rn = abs(normalize(cross(dx, dy))); vec3 w = vec3(0., 0., smoothstep(.35, .75, rn.z));
      vec4 fine = grain(3.1 * pores, w), pore = grain(1.15 * pores, w), slow = grain(.21, w); float n = (fine.r - .5) * .5 + (pore.g - .5) * .5, ax = abs(vR.x) / .216;
      // The outline of the lips, in the shut pose.
      float bow = .118 * pow(max(0., 1. - pow(ax, 2.1)), .92) - .017 * exp(-pow(vR.x / .024, 2.)), low = .150 * pow(max(0., 1. - ax * ax), .72), y = vR.y - 6.787; float side = y > 0. ? bow - y : low + y; float isLip = smoothstep(-.003, .003, side + n * .0016) * smoothstep(1.10, 1.16, vR.z) * step(ax, 1.);
      float inside = smoothstep(.34, .10, vA) * step(abs(y), .2);
      // Creases run up and down each lip.
      float cr = texture2D(noise, vec2(vR.x * 2.6 + y * .15, .3 + sign(y) * .2 + y * .32)).r + .5 * texture2D(noise, vec2(vR.x * 6.1, .7 + y * .5)).g - .75; vec3 T = normalize(cross(vec3(0., 1., 0.), N)); vec3 L = normalize(N + T * cr * .42 * isLip + (fine.rgb - .5) * .10);
      vec3 R = red - vP, B = blue - vP; float rl = length(R); R /= rl; B = normalize(B); vec3 K = normalize(key); float k = dot(L, K) * .5 + .5 + n * .10, f = 1. - max(dot(N, V), 0.);
      vec3 c = mix(deep, shade, band(k, .46, .12)); c = mix(c, mid, band(k, .74, .10) * .85); c = mix(c, light, band(k, .94, .05) * .45); c *= .80 + .40 * slow.b;
      vec3 q = mix(lip * .04, lip * .20, band(k, .44, .08)); q = mix(q, lip * .62, band(k, .66, .07)); q = mix(q, lip, band(k, .88, .06)); q *= .80 + .34 * smoothstep(-.4, .5, cr); q *= mix(.45, 1., smoothstep(.0, .035, side)); c = mix(c * mix(1., .55, smoothstep(.02, .0, abs(side)) * (1. - isLip) * step(ax, 1.02)), q, isLip);
      float r = max(0., dot(L, R)) * redPower / (1. + rl * rl * .010); c += mix(mid, lip, isLip) * vec3(1.5, .28, .2) * band(r, .42, .16) * .30;
      // The shine: broken into grains on skin, long and wet on lips.
      float h = max(0., dot(L, normalize(K + V))), s = pow(h, 26.); c += wet * smoothstep(.52, .70, fine.g * .6 + pore.r * .4) * smoothstep(.10, .75, s + n * .12) * (1. - isLip) * .62; c += wet * smoothstep(.42, .72, pow(h, 38.) + cr * .30 + n * .22) * isLip * .62; c += wet * .08 * smoothstep(.25, .8, pow(h, 9.) + n * .3) * (1. - isLip) * mid * 3.;
      float b = max(0., dot(N, B)) * bluePower; c += vec3(.16, .28, 1.) * band(b * (.25 + f), .66, .12) * .16 * (1. - isLip) + vec3(.30, .46, 1.) * band(b * f, .70, .10) * .42 * (.3 + fine.b) * (1. - .7 * isLip);
      c *= (1. - .97 * inside) * mix(1., smoothstep(.05, .85, vA), .75); if (!gl_FrontFacing) c *= .05;
      // Falls into the dark at the edges of the cut-out.
      c *= smoothstep(6.14, 6.42, vR.y) * smoothstep(7.32, 7.20, vR.y) * smoothstep(.31, .62, vR.z) * smoothstep(.79, .66, abs(vR.x)); gl_FragColor = vec4(c * dim, 1.); }` })
export function mouthMesh(kit, material) { const g = kit.mesh('lips.p', 'lips.n', 'lips.i'); g.setAttribute('d', new THREE.BufferAttribute(kit.get('lips.d'), 3)); g.setAttribute('a', new THREE.BufferAttribute(kit.get('lips.a'), 1)); g.setAttribute('m', new THREE.BufferAttribute(kit.get('lips.m'), 3)); return new THREE.Mesh(g, material) }
// Dots or wires that stay on the skin while the mouth moves. lift: how far off the skin, in the mesh's own units.
export const riding = (parted, lift = .002, more = '') => ({ extra: { open: parted }, head: 'uniform float open; attribute vec3 d;', move: `p = position + normal * ${lift.toFixed(4)} + d * open; ${more}` })
export const ride = (o, d) => { o.geometry.setAttribute('d', new THREE.BufferAttribute(d, 3)); return o }
