// The reading part of the page. It works without WebGL.
import { YEAR, TAGS, BENCH, OPEN, OPENING, BRAKING, WATCH, USE, MORE, MONTHS, SENT, FOUND, HELD } from './facts.js'
import { mark, emblem } from './ui.js'
import './field.js'
const $ = s => document.querySelector(s), html = (s, h) => { $(s).innerHTML = h }
const source = (name, url, read) => `<a class="src" href="${url}"><i class="mark${read === 'page' ? ' full' : ''}"></i>${name}</a>`

document.querySelectorAll('.brand').forEach(b => { b.innerHTML = mark }); $('#bar .brand').insertAdjacentHTML('beforeend', '<span>up to 29 december 2026</span>'); html('#end', emblem)

// ---- the year. Events take turns left and right of the line.
let side = 0
html('#timeline', '<i class="axis"></i>' + MONTHS.map(([name], m) => { const list = YEAR.filter(e => e[0] === m + 1); if (list.length % 2 === 0) side = 0
  return `<li><h2 class="month">${name.slice(0, 3).toLowerCase()}<span class="sr">${name.slice(3)}</span></h2>${list.map(([, day, tags, text, who, url, read]) => `<div class="event ${side++ % 2 ? 'r' : ''}" data-tags="${tags}"><b>${day}</b><p>${text}</p>${source(who, url, read)}</div>`).join('')}</li>` }).join(''))
html('#tags', TAGS.map(([tag, name], i) => `<button data-tag="${tag}" aria-pressed="${!i}">${name}</button>`).join(''))
$('#tags').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; $('#tags').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); let turn = 0
  document.querySelectorAll('#timeline > li').forEach(li => { let any = 0; li.querySelectorAll('.event').forEach(ev => { ev.hidden = b.dataset.tag && !ev.dataset.tags.split(' ').includes(b.dataset.tag); if (!ev.hidden) { any++; ev.classList.toggle('r', turn++ % 2 === 1) } }); li.hidden = !any })
}

// ---- benchmarks
const KINDS = [['start', 'was', 'Start of 2026'], ['now', 'now', 'Best now'], ['open', 'open', 'Best open weight']]
html('#chart tbody', BENCH.map(r => `<tr><th scope="row"><b>${r.name}</b>${r.what}<br>${source(r.by, r.url)}${r.note ? `<br><small>${r.note}</small>` : ''}</th>
  <td class="plot"><div class="track">${r.start ? `<i class="run" style="left:${r.start[0]}%;width:${r.now[0] - r.start[0]}%"></i>` : ''}${KINDS.map(([k, c, l]) => r[k] ? `<span class="hit${k === 'open' ? ' low' : ''}" style="left:${r[k][0]}%" data-tip="${l}: ${r[k][0]}%, ${r[k][1]}"><i class="bead ${c}"></i></span>` : '').join('')}</div></td>
  ${KINDS.map(([k, , l]) => `<td class="num" data-l="${l}">${r[k] ? `<b>${r[k][0]}%</b><small>${r[k][1]}</small>` : '<small>Did not exist</small>'}</td>`).join('')}</tr>`).join(''))
const tip = $('#tip')
$('#chart').addEventListener('pointerover', e => { const h = e.target.closest('.hit'); tip.hidden = !h; if (!h) return; tip.textContent = h.dataset.tip; const r = h.getBoundingClientRect(), w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = r.top - tip.offsetHeight - 2 + 'px' })
$('#chart').addEventListener('pointerleave', () => { tip.hidden = true }); addEventListener('scroll', () => { tip.hidden = true }, { passive: true })
const dots = (n, lit) => Array.from({ length: n }, (_, i) => `<i${i < lit ? ' class="lit"' : ''}></i>`).join('')
html('#h-was', dots(5, 5) + '<i class="lit" style="scale:.55"></i>'); html('#h-now', dots(27, 27))

// ---- agents, finds and rules
html('#sent', SENT.map(([when, n], i) => `<div><p><span>${when}</span><b>${n}%</b></p><div class="dots${i ? ' red' : ''}">${dots(50, Math.round(n / 2))}</div></div>`).join('') + source('OpenRouter', 'https://openrouter.ai/state-of-ai/2026'))
html('#found-list', FOUND.map(([when, text, who, url, read]) => `<li><h3>${when.toLowerCase()}</h3><div><p>${text}</p>${source(who, url, read)}</div></li>`).join(''))
html('#held-list', HELD.map(([what, by, text, days, who, url, read]) => `<li><b>${what}</b><span>${by}</span><div>${days ? `<div class="dots red" role="img" aria-label="${days} days">${dots(days, days)}</div>` : ''}<p>${text}</p>${source(who, url, read)}</div></li>`).join(''))

// ---- the gap: two lines through the points that were measured
const gap = $('#gap'), drawGap = new ResizeObserver(() => {
  const w = gap.clientWidth, h = gap.clientHeight, x = d => 4 + (w - 74) * d / 365, y = v => h - 44 - (v - 142) / 38 * (h - 70), at = p => p.map(([d, v]) => `${x(d)} ${y(v)}`).join('L')
  const closed = [[0, 155], [355, 177]], open = [[0, 146], [308, 161], [363, 161]], bead = ([d, v], c) => `<circle cx="${x(d)}" cy="${y(v)}" r="7" fill="${c}" stroke="#050508" stroke-width="2"/>`, text = (X, Y, t, more = '') => `<text x="${X}" y="${Y}" fill="#e9ecff" ${more}>${t}</text>`
  gap.innerHTML = `<g fill="none" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="0 9"><path d="M${at(closed)}" stroke="#ff3b36"/><path d="M${at(open)}" stroke="#5b82ff"/><path d="M${x(363)} ${y(175)}V${y(162.4)}" stroke="#a5afdd" stroke-width="2.4" stroke-dasharray="0 7"/></g>
    ${bead(closed[0], '#ff3b36')}${bead(closed[1], '#ff3b36')}${bead(open[0], '#5b82ff')}${bead(open[1], '#5b82ff')}
    ${w < 420 ? text(x(0) - 4, y(155) - 16, '155') : text(x(0) + 14, y(155) + 18, '155 GPT-5.2 Pro')}${text(x(355) + 8, y(177) - 16, '177 GPT-Ada', 'text-anchor="end"')}${text(x(0) + 4, y(146) + 26, '146 DeepSeek V3.2')}${text(w < 420 ? x(363) + 4 : x(308) + 20, y(161) + (w < 420 ? 34 : 28), '161 Kimi K3.1 Pro', w < 420 ? 'text-anchor="end"' : 'text-anchor="middle"')}
    <text x="${x(363) + 10}" y="${y(169) + 9}" fill="#e9ecff" style="font:36px 'Jacquard 24'">16</text>${text(x(0) - 4, h - 4, 'January 2026', 'fill-opacity=".75"')}${text(x(365), h - 4, 'December 2026', 'text-anchor="end" fill-opacity=".75"')}`
}); drawGap.observe(gap)

// ---- open weights
html('#models', OPEN.map(([name, who, total, live, lic, plain, date, url]) => `<li><p><b>${name}</b><span>${who}, ${date}</span></p><div class="dots" role="img" aria-label="${total} billion weights${live ? `, up to ${live} billion active` : ''}">${dots(Math.round(total / 20), live ? Math.max(1, Math.round(live / 20)) : 0)}</div><p class="small">${total >= 1000 ? total / 1000 + ' trillion' : total + ' billion'} weights, ${live ? (name.startsWith('Deep') ? '8 to 16' : live) + ' billion active' : 'active share not found'}</p><p><span class="lic"><i class="bead ${plain ? 'open' : 'was'}"></i>${lic}</span>${source('Model page', url)}</p></li>`).join(''))
html('#use', USE.map(([what, n, who, url]) => `<div><p><span>${what}<br>${source(who, url)}</span><b>${n}%</b></p><div class="dots">${dots(50, Math.round(n / 2))}</div></div>`).join(''))
const road = list => list.map(([t, p, who, url]) => `<div><b>${t}</b><p>${p}</p>${source(who, url)}</div>`).join('')
html('#opening', road(OPENING)); html('#braking', road(BRAKING))
html('#watch', WATCH.map(([when, what, who, url]) => `<li><b>${when.toLowerCase()}</b>${what}<br>${source(who, url)}</li>`).join(''))

// ---- every page used, by who wrote it
const by = new Map(), add = (who, url, read) => { if (!by.has(who)) by.set(who, new Map()); if (!by.get(who).has(url)) by.get(who).set(url, read) }
YEAR.forEach(e => add(e[4], e[5], e[6])); BENCH.forEach(r => add(r.by.split(',')[0], r.url)); OPEN.forEach(m => add(m[1], m[7])); USE.forEach(u => add(u[2], u[3])); for (const l of [OPENING, BRAKING, WATCH]) l.forEach(r => add(r[2], r[3])); FOUND.forEach(f => add(f[2], f[3], f[4])); HELD.forEach(h => add(h[4], h[5], h[6])); MORE.forEach(([who, , url]) => add(who, url))
const NAMES = { news260424: 'V4 Preview, 24 April', news261214: 'V4.1 Flash, 14 December', '1744': 'Regulation 2026/1744', review: 'GPQA Diamond review', 'BF16': 'GLM-5.4' }
const label = url => {
  const p = new URL(url).pathname.split('/').filter(s => s && !/^(oj|eng)$/.test(s)), s = decodeURIComponent(p.pop() || ''), known = Object.keys(NAMES).find(k => s === k || s.endsWith('-' + k)); if (known) return NAMES[known]
  return s.replace(/\.pdf$/, '').replace(/^(\d{4}-\d\d-\d\d|\d\d\.\d\d\.\d\d)-/, '').replace(/(\d)-(\d)(?!\d)/g, '$1.$2').replace(/[-_]/g, ' ').replace(/^./, c => c.toUpperCase())
}
html('#links', [...by].sort((a, b) => a[0].localeCompare(b[0])).map(([who, pages]) => `<li><b>${who}</b>${[...pages].map(([url, read]) => `<a href="${url}"><i class="mark${read === 'page' ? ' full' : ''}"></i>${label(url)}</a>`).join('')}</li>`).join(''))

// ---- where you are
const links = [...document.querySelectorAll('.links a')], seen = new IntersectionObserver(list => { for (const e of list) { const a = links.find(a => a.hash === '#' + e.target.id); if (!a) continue; a.toggleAttribute('aria-current', e.isIntersecting); if (e.isIntersecting) { const strip = a.parentNode; strip.scrollTo({ left: a.offsetLeft - strip.offsetLeft - (strip.clientWidth - a.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }) } } }, { rootMargin: '-45% 0px -50%' }); document.querySelectorAll('.band').forEach(s => seen.observe(s))
new IntersectionObserver(([e]) => document.documentElement.classList.toggle('past', !e.isIntersecting && e.boundingClientRect.top < 0), { rootMargin: '-70px 0px 0px' }).observe($('#link'))
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
