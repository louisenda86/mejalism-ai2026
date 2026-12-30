// The MEJALISM CORP monitor. Drawn small on a canvas, shown through a dot mask.
import * as THREE from '../vendor/three.module.js'
import { shared } from './shared.js'
import { word } from './sigil.js'
import { MONTHS } from './facts.js'
export class Screen {
  constructor(w, h) {
    this.c = document.createElement('canvas'); this.c.width = 1040; this.c.height = Math.round(1040 * h / w); this.g = this.c.getContext('2d'); this.t = new THREE.CanvasTexture(this.c); this.t.generateMipmaps = false; this.t.minFilter = THREE.LinearFilter; this.state = ''
    this.material = new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, uniforms: { map: { value: this.t }, time: shared.time, kick: shared.kick, jolt: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform sampler2D map; uniform float time, kick, jolt; varying vec2 vUv; float h(float n){ return fract(sin(n * 91.7) * 4375.5); }
        void main(){ vec2 q = vUv - .5, uv = .5 + q * (1. + dot(q, q) * .05); float row = floor(uv.y * 40.); uv.x += (h(row + floor(time * 24.)) - .5) * .05 * jolt * step(.6, h(row * 1.7 + floor(time * 12.)));
          vec3 c = texture2D(map, uv).rgb; vec2 g = fract(uv * vec2(260., 156.)) - .5; float d = smoothstep(.62, .20, length(g)); float roll = .85 + .15 * sin(uv.y * 9. - time * 1.0472);
          c = c * (.35 + 1.15 * d) * roll * (1.25 + kick * .2) + vec3(.010, .018, .075) * (1. - dot(q, q) * 2.4); if (max(abs(q.x), abs(q.y)) > .5) discard; gl_FragColor = vec4(c, 1.); }` })
  }
  // month: 0 to 11. k: how far into the month, 0 to 1. score: the ARC line.
  draw(month, k) {
    const line = MONTHS[month][1], shown = Math.ceil(Math.min(1, k * 2.6) * line.length), key = month + ':' + shown + ':' + Math.floor(k * 10); if (key === this.state) return; this.state = key
    const { g, c } = this, W = c.width, H = c.height, blue = '#6f8dff', pale = '#dbe4ff', red = '#ff2f2f'; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H)
    this.mark ||= (() => { const w = word('MEJALISM CORP', { scale: .42 }); return { path: new Path2D(w.d), width: w.width } })()
    g.save(); g.translate((W - this.mark.width) / 2, 46); g.fillStyle = pale; g.fill(this.mark.path); g.restore()
    g.fillStyle = '#3f62ff'; for (let x = 60; x < W - 60; x += 10) g.fillRect(x, 124, 4, 4)
    g.textBaseline = 'alphabetic'; g.textAlign = 'center'; g.fillStyle = pale; g.font = '214px "Jacquard 24", serif'; g.fillText(MONTHS[month][0].toLowerCase(), W / 2, 318)
    g.fillStyle = blue; g.font = '500 50px "Hanken Grotesk", sans-serif'; const words = line.slice(0, shown).split(' '), full = line.split(' '), rows = [['']]; let row = ''
    // Break on the finished line so words do not jump while they are typed.
    const breaks = []; full.forEach((w, i) => { const next = row ? row + ' ' + w : w; if (g.measureText(next).width > W - 150) { breaks.push(i); row = w } else row = next })
    const out = []; let from = 0; for (const b of [...breaks, full.length]) { out.push(words.slice(from, b).join(' ')); from = b } out.forEach((r, i) => g.fillText(r, W / 2, 424 + i * 58))
    // The year as twelve ticks.
    for (let i = 0; i < 12; i++) { const x = W / 2 + (i - 5.5) * 62; g.fillStyle = i < month ? '#4a6bff' : i === month ? red : '#1d2c70'; const h = i === month ? 26 : 12; g.beginPath(); g.moveTo(x, H - 46 - h); g.lineTo(x + 5, H - 46); g.lineTo(x, H - 46 + h); g.lineTo(x - 5, H - 46); g.fill() }
    this.t.needsUpdate = true
  }
}
