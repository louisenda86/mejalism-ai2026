// The interface is drawn with the same thorn as everything else.
import { word, draw, thorn, EMBLEM, ICONS } from './sigil.js'
export const icon = (...names) => `<svg viewBox="0 0 24 24" aria-hidden="true">${names.map(([n, c = '']) => `<path class="${c}" d="${ICONS[n]}"/>`).join('')}</svg>`
export const tally = n => `<svg viewBox="0 0 ${n * 7} 24" width="${n * 7}" height="24" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<path d="${thorn([[i * 7 + 4.4, 0], [i * 7 + 3.4, 12], [i * 7 + 2.6, 24]], 2.6, .42)}"/>`).join('')}</svg>`
export const mark = (() => { const w = word('MEJALISM CORP', { scale: .2, x: 6, y: 6 }); return `<svg viewBox="0 0 ${Math.ceil(w.width + 14)} 36" role="img" aria-label="MEJALISM CORP"><path d="${w.d}"/></svg>` })()
export const emblem = `<svg viewBox="-160 -170 320 330" aria-hidden="true"><path d="${draw(EMBLEM)}"/></svg>`
// The arrow you hold: a barbed point with a dark edge so it shows on any light.
const barb = [[[[2, 2], [8, 13], [10, 26]], 4.4, .5], [[[2, 2], [13, 8], [26, 10]], 4.4, .5], [[[3, 3], [13, 13], [27, 27]], 3.6, .32], [[[14, 20], [18, 18], [20, 14]], 2.2, .5]]
export function cursor(hot) { const d = draw(barb), svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="${d}" fill="#000" stroke="#000" stroke-width="2.4" stroke-linejoin="round" opacity=".7"/><path d="${d}" fill="${hot ? '#ff4a44' : '#e8ecff'}"/></svg>`; return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 2 2, ${hot ? 'pointer' : 'default'}` }
// A mark left where you press.
const STAMP = [...Array(6)].flatMap((_, i) => { const a = i * Math.PI / 3 + .52, c = Math.cos(a), s = Math.sin(a), at = (r, k) => [r * c - k * s, r * s + k * c], long = i % 3 === 0 ? 1.35 : 1; return [[[at(10, 0), at(26 * long, 5), at(58 * long, 0)], 5, .35], [[at(24, 3), at(32, 14), at(46, 16)], 3, .4]] })
export const stamp = `<svg viewBox="-80 -80 160 160" aria-hidden="true"><path d="${draw(STAMP)}"/></svg>`
