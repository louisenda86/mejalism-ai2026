// Lettering inside the scenes: a small canvas shown through a mask of dots, like the monitor.
import * as THREE from '../vendor/three.module.js'
import { shared } from './shared.js'
import { word } from './sigil.js'
export const PALE = '#c9d6ff', RED = '#ff3a34', BLUE = '#a9bcff'
let mark; const wordmark = () => mark ||= (() => { const w = word('MEJALISM CORP', { scale: 1 }); return { path: new Path2D(w.d), width: w.width } })()
// The company name, `size` high at its capitals. Returns its width.
export function sign(g, x, y, size, color = PALE) { const m = wordmark(), k = size / 100; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = color; g.fill(m.path); g.restore(); return m.width * k }
// w, h in scene units; tall: how many scene units fit in the height of the picture, so the dots come out the same size everywhere.
export function panel(w, h, { tall = 5.4, fine = 1, gain = 1.2, depth = false, order = 6, px } = {}) {
  const res = px || Math.min(240, 1900 / w), c = document.createElement('canvas'); c.width = Math.round(w * res); c.height = Math.round(h * res); const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter
  const cells = 460 / tall * fine, m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: depth, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { map: { value: tex }, kick: shared.kick, gain: { value: gain }, cells: { value: new THREE.Vector2(w * cells, h * cells) } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D map; uniform float kick, gain; uniform vec2 cells; varying vec2 vUv; void main(){ vec3 c = texture2D(map, vUv).rgb; vec2 q = fract(vUv * cells) - .5; gl_FragColor = vec4(c * (.45 + 1.1 * smoothstep(.62, .2, length(q))) * gain * (1. + kick * .15), 1.); }' }))
  m.renderOrder = order; let was = null
  // Paints only when `key` changes. The painter works in units of a hundredth of the panel's height.
  m.paint = (key, draw) => { if (key === was) return; was = key; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); const k = c.height / 100; g.setTransform(k, 0, 0, k, 0, 0); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; draw(g, c.width / k, 100); tex.needsUpdate = true }
  m.set = (k, v) => { m.material.uniforms[k].value = v }; return m
}
export const JACQUARD = '"Jacquard 24", serif', HANKEN = '"Hanken Grotesk", sans-serif'
// Breaks a line where the finished text will break, so words do not jump while they are typed.
export function wrap(g, text, room) { const rows = []; let row = ''; for (const w of text.split(' ')) { const next = row ? row + ' ' + w : w; if (row && g.measureText(next).width > room) { rows.push(row); row = w } else row = next } return [...rows, row] }
// A date or a figure in red, a sentence under it, and the company name. list: [[head, text], ...]
export function news(list, w, h, { align = 'left', head = 34, body = 11.4, name = true, ...more } = {}) {
  const m = panel(w, h, more)
  m.write = (i, k) => {
    const [a, b] = list[i], n = Math.ceil(Math.min(1, k * 2.2) * b.length)
    m.paint(i + ':' + n, (g, W) => {
      const x = align === 'left' ? 1 : align === 'right' ? W - 1 : W / 2; g.textAlign = align; g.fillStyle = RED; let size = head; g.font = `${size}px ${JACQUARD}`; const wide = g.measureText(a).width; if (wide > W - 2) { size *= (W - 2) / wide; g.font = `${size}px ${JACQUARD}` } g.fillText(a, x, head * .82)
      g.fillStyle = BLUE; g.font = `500 ${body}px ${HANKEN}`; let left = n; wrap(g, b, W - 3).forEach((row, j) => { g.fillText(row.slice(0, Math.max(0, left)), x, head * .82 + body * 1.55 + j * body * 1.24); left -= row.length + 1 })
      if (name) { const width = wordmark().width * .085; sign(g, align === 'left' ? 1 : align === 'right' ? W - width - 1 : (W - width) / 2, 87, 8.5, '#8fa6f0') }
    })
  }
  return m
}
