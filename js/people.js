// Unpacks the figures, all baked from the CC0 MakeHuman mesh. people: two busts, a hand, hair and dotted contours.
// close: a face, a mouth that opens with its net and teeth, and a worker made of wires.
import * as THREE from '../vendor/three.module.js'
// The numbers travel as base64 in JSON, because a .bin file does not reach everyone who can open the page.
const unpack = text => { const parts = JSON.parse(text).base64.map(atob), out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) for (let i = 0; i < p.length; i++) out[at++] = p.charCodeAt(i); return out.buffer }
// Reads the file piece by piece so the page can show how much has arrived.
async function bytes(url, size) { const r = await fetch(url); if (!r.ok) throw new Error('models'); if (!r.body) return r.text(); const parts = [], reader = r.body.getReader(); let n = 0; for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); n += value.length; dispatchEvent(new CustomEvent('bytes', { detail: Math.min(1, n / size) })) } return new Blob(parts).text() }
const load = (name, size) => Promise.all([fetch(`models/${name}.json`).then(r => r.json()), bytes(`models/${name}-data.json`, size).then(unpack)]).then(([toc, buf]) => {
  const get = name => {
    const d = toc[name]
    if (d.kind === 'q16') { const s = new Uint16Array(buf, d.at, d.n), o = new Float32Array(d.n), k = d.hi.map((h, i) => (h - d.lo[i]) / 65535); for (let i = 0; i < d.n; i++) o[i] = s[i] * k[i % 3] + d.lo[i % 3]; return o }
    if (d.kind === 'n8') { const s = new Int8Array(buf, d.at, d.n), o = new Float32Array(d.n); for (let i = 0; i < d.n; i++) o[i] = s[i] / 127; return o }
    if (d.kind === 'u8') return Float32Array.from(new Uint8Array(buf, d.at, d.n), v => v / 255)
    return new Uint16Array(buf, d.at, d.n)
  }
  const mesh = (p, n, i, more = {}) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(get(p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(get(n), 3)); for (const [k, v] of Object.entries(more)) g.setAttribute(k, new THREE.BufferAttribute(get(v), 1)); if (i) g.setIndex(new THREE.BufferAttribute(get(i), 1)); return g }
  return { get, mesh, per: name => toc[name].per }
})
const kept = {}, once = (name, size) => kept[name] ||= load(name, size).catch(e => { delete kept[name]; throw e })
export const people = () => once('people', 2022759), close = () => once('close', 2577872)
