// Two slowed lofi beds locked to the picture, a little tape hiss, and one-shot sounds.
import { BED, TRACK } from './shared.js'
const PAD = .25, BEDS = { link: 'pulse', open: 'open-bed' }, SHOTS = ['bell', 'chime', 'breeze', 'open', 'key'], LEVEL = .95, BED_LEVEL = .92
// The desk: beds and hiss through one filter, one-shots beside them, a limiter at the end. The same for the page and for a video.
function desk(c) {
  const gain = v => { const g = c.createGain(); g.gain.value = v; return g }, out = gain(0), limit = c.createDynamicsCompressor(), wall = c.createBiquadFilter(), fx = gain(.8), beds = { link: gain(0), open: gain(0) }
  limit.threshold.value = -5; limit.ratio.value = 9; limit.attack.value = .003; limit.release.value = .18; out.connect(limit).connect(c.destination); wall.type = 'lowpass'; wall.frequency.value = 12000; wall.connect(out); for (const g of Object.values(beds)) g.connect(wall); fx.connect(out)
  const hiss = c.createBuffer(1, c.sampleRate * 7, c.sampleRate), d = hiss.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = b * .97 + (Math.random() * 2 - 1) * .03; d[i] = b * .5; if (Math.random() < .00006) for (let k = 0; k < 40 && i + k < d.length; k++) d[i + k] += (Math.random() - .5) * .5 * Math.exp(-k / 9) } const s = c.createBufferSource(); s.buffer = hiss; s.loop = true; s.connect(gain(.10)).connect(wall); s.start()
  return { out, wall, beds, fx }
}
function bed(c, buffer, to, when, pos) { const s = c.createBufferSource(); s.buffer = buffer; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + BED; s.connect(to); s.start(when, PAD + pos % BED); return s }
function thump(c, to, when, power) { for (const [at, f, v] of [[0, 62, 1], [.19, 50, .7]]) { const o = c.createOscillator(), g = c.createGain(), t = when + at; o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f * .6, t + .16); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.95 * v * power, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + .30); o.connect(g).connect(to); o.start(t); o.stop(t + .32) } }
function shot(c, buffer, to, when, gain, rate, pan) { const s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner?.(); s.buffer = buffer; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); if (p) { p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p).connect(to) } else g.connect(to); s.start(when) }

export class Sound {
  constructor() { this.on = false; this.bytes = {}; this.buffers = {}; this.scene = 'link'; this.near = true }
  preload() { for (const n of [...Object.values(BEDS), ...SHOTS]) this.bytes[n] ||= fetch(`audio/${n}.mp3`).then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer() }); for (const p of Object.values(this.bytes)) p.catch(() => {}) }
  // Decodes once, with whichever context asks first. Decoding empties the downloaded bytes.
  decode(c) { this.preload(); return this.ready ||= Promise.all(Object.entries(this.bytes).map(async ([n, p]) => { this.buffers[n] = await c.decodeAudioData(await p) })).catch(e => { this.ready = null; this.bytes = {}; throw e }) }
  async enable(getTime) {
    this.on = true
    if (!this.ctx) { const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); Object.assign(this, desk(c)); c.resume() }
    this.decode(this.ctx); await this.ctx.resume(); await this.ready; if (!this.sources) this.cue(getTime()); this.enter(this.scene, this.near, .05); if (this.on) this.out.gain.setTargetAtTime(LEVEL, this.ctx.currentTime, .3)
  }
  mute() { this.on = false; this.out?.gain.setTargetAtTime(0, this.ctx.currentTime, .08) }
  // Start both beds together, `pos` seconds in.
  cue(pos) { this.halt(); if (!this.ctx || !this.buffers.pulse) return; const when = this.ctx.currentTime + .05; this.sources = Object.entries(BEDS).map(([k, n]) => bed(this.ctx, this.buffers[n], this.beds[k], when, pos + .05)); this.origin = when - .05 - pos }
  halt() { this.sources?.forEach(s => { try { s.stop() } catch {} }); this.sources = null }
  // Where in the bed the ear is now.
  time() { return this.sources && this.ctx.state === 'running' ? ((this.ctx.currentTime - this.origin - Math.min(.25, this.ctx.outputLatency || this.ctx.baseLatency || 0)) % BED + BED) % BED : null }
  // The music changes hands between scenes and moves into the next room while you read.
  enter(scene, near, slope = .6) { this.scene = scene; this.near = near; if (!this.ctx) return; const now = this.ctx.currentTime, song = TRACK[scene]; for (const [n, g] of Object.entries(this.beds)) g.gain.setTargetAtTime(n === song ? (near ? BED_LEVEL : .62) : 0, now, slope); this.wall.frequency.setTargetAtTime(near ? 12000 : 1500, now, slope) }
  hit(name, gain = 1, rate = 1, pan = 0) { if (!this.on || this.ctx?.state !== 'running') return; if (name === 'thump') thump(this.ctx, this.fx, this.ctx.currentTime, gain); else if (this.buffers[name]) shot(this.ctx, this.buffers[name], this.fx, this.ctx.currentTime, gain, rate, pan) }
  // The same mix worked out ahead of time for a video. `hits` holds [seconds, name, gain, rate, pan].
  async render({ scene, from, seconds, hits = [], edge = .012 }) {
    const c = new OfflineAudioContext(2, Math.round(seconds * 48000), 48000); await this.decode(c); const d = desk(c), g = d.out.gain
    g.setValueAtTime(0, 0); g.linearRampToValueAtTime(LEVEL, edge); g.setValueAtTime(LEVEL, seconds - edge); g.linearRampToValueAtTime(0, seconds); const song = TRACK[scene]; d.beds[song].gain.value = BED_LEVEL; bed(c, this.buffers[BEDS[song]], d.beds[song], 0, from)
    for (const [t, name, gain = 1, rate = 1, pan = 0] of hits) if (t < seconds) { if (name === 'thump') thump(c, d.fx, t, gain); else if (this.buffers[name]) shot(c, this.buffers[name], d.fx, t, gain, rate, pan) }
    return c.startRendering()
  }
}
