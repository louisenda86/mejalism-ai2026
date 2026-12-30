// Values every material reads: time, the beat, the pointer and the last eight touches.
import * as THREE from '../vendor/three.module.js'
import { BPM, LOOP, BED, RATE, SCORE } from './score.js'
export { BPM, LOOP, BED }
const u = v => ({ value: v })
export const shared = { time: u(0), kick: u(0), hat: u(0), heart: u(0), aspect: u(16 / 9), tall: u(1080), px: u(new THREE.Vector2()), thin: u(1), pointer: u(new THREE.Vector2(9, 9)), wind: u(0), touches: u(Array.from({ length: 8 }, () => new THREE.Vector4(9, 9, 99, 0))) }
const read = (text, t) => { const f = t * RATE, i = Math.floor(f), k = f - i, n = text.length, a = parseInt(text[i % n], 36), b = parseInt(text[(i + 1) % n], 36); return (a + (b - a) * k) / 35 }
// Which of the two songs each scene is played to.
export const TRACK = { link: 'link', night: 'open', found: 'link', test: 'link', held: 'open', race: 'link', open: 'open' }
let kick = 0, hat = 0
// t: picture time, 0 to 30. heard: place in the 60 second music bed.
export function clock(t, heard, slug, dt) {
  const s = SCORE[TRACK[slug]], at = ((heard % BED) + BED) % BED, beat = at * BPM / 60, f = beat % 1
  kick = Math.max(kick * Math.exp(-dt * 5.5), read(s.low, at) ** 1.5); hat = Math.max(hat * Math.exp(-dt * 9), read(s.high, at) ** 1.4)
  // The wire heart beats twice a beat: lub at 0, dub at a third.
  const heart = Math.exp(-f * 9) + .62 * Math.exp(-Math.max(0, f - .30) * 11) * (f > .30)
  shared.time.value = t; shared.kick.value = kick; shared.hat.value = hat; shared.heart.value = heart
  return { kick, hat, heart, beat }
}
export const smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
export const seeded = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
