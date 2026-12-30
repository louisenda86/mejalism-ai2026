// Runs the seven scenes on one canvas. The canvas and its controls move to whichever stage is on screen.
import * as THREE from '../vendor/three.module.js'
import { Film } from './film.js'
import { shared, clock, LOOP, BED } from './shared.js'
import { Sound } from './audio.js'
import { icon, cursor, stamp } from './ui.js'
import { setDetail } from './ink.js'
import { make, breathe } from './record.js'
import { reel } from './reel.js'

// In a frame the page cannot see its own address, so it shares the public one.
const LINK = window.top === window.self ? '' : 'https://louisenda86.github.io/mejalism-ai2026/'
const SCENES = [
  { slug: 'link', title: 'ai in 2026', load: () => import('./scene-link.js'), alt: 'A person in red light faces a woman made of blue dots. A red line joins them through a MEJALISM CORP monitor.', text: 'Thirty seconds, twelve months. The monitor gives one line of news for each month while the hologram comes together. Press the monitor to skip a month, press the heart to make it beat, and move over the dots to stir them.' },
  { slug: 'night', title: 'night shift', load: () => import('./scene-night.js'), alt: 'A person sleeps under a red blanket. Beside the bed a blue hologram in a work jacket goes through 27 glowing sheets.', text: 'One night, from eleven to seven. While the person sleeps, the hologram works through 27 sheets, one for each hour of the longest job in the text below. Press the clock to skip an hour, or press the sheets to hurry the work.' },
  { slug: 'found', title: 'found', load: () => import('./scene-found.js'), alt: 'Two faces in profile. Between them red and green points settle into a net of triangles.', text: 'The points drift until they sit exactly one unit apart, and a red line joins every such pair. This is the question behind the geometry conjecture that fell in May. Press the net to shake it loose, or push the points aside.' },
  { slug: 'test', title: 'under test', load: () => import('./scene-test.js'), alt: 'Red lips and a nose, very near. A dotted measuring sheet in front of them shows the score of a benchmark.', text: 'Six tests, five seconds each. The red line runs from the score at the start of 2026 to the best score now, and the blue bead marks the best open weights. Press the sheet for the next test.' },
  { slug: 'held', title: 'held back', load: () => import('./scene-held.js'), alt: 'Red lips under a net of blue wire. Rings of dots leave the mouth and stop at a red line.', text: 'The mouth tries to speak. Each time a rule lands, the net pulls tight and turns red, then slowly lets go. Press the lips to pull the net yourself, or press the text for the next rule.' },
  { slug: 'race', title: 'the gap', load: () => import('./scene-race.js'), alt: 'Two eight-sided windows. In one, two dark heads face each other against blue light. In the other, a blue cone and a red cone meet at a point.', text: 'Two heads stand as far apart as the best open and closed models are on the Epoch index. The cones beside them grow with the scores. Press either window to stir it, or press the text to move on.' },
  { slug: 'open', title: 'open weights', load: () => import('./scene-open.js'), alt: 'Two hands hold a glowing sheet of blue dots. Its lower edge comes apart and drifts away.', text: 'The sheet is a model, and each dot is a weight. The threads at its lower edge let go and the weights drift out. Push the sheet with the pointer, or press it to shake more loose.' },
]
const $ = s => document.querySelector(s), root = document.documentElement, ui = $('#ui'), show = $('#show'), stages = SCENES.map(s => $('#' + s.slug))
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches
const canvas = document.createElement('canvas'); canvas.id = 'view'; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-describedby', 'keys')
const sound = new Sound(), ray = new THREE.Raycaster(), aim = new THREE.Vector2(9, 9), lean = new THREE.Vector2(), leanTo = new THREE.Vector2(), turn = new THREE.Vector2(), turnTo = new THREE.Vector2()
// While a video is made, time is counted in its frames.
let tick = null, making = false, taking = null; const takes = [], now = () => tick ?? performance.now() / 1000
let renderer, film, host = -1, current = -1, active = null, playing = !calm, pos = 0, fade = 0, want = 1, job = 0, inView = false, zoom = 1, zoomTo = 1, wind = 0, blow = 0
const built = new Map(), born = Array(8).fill(-99), instant = { behavior: calm ? 'instant' : 'smooth', block: 'start' }

// ---- 1080p, unless the machine or the window asks for less
const STEPS = [[1920, 1080, 4], [1600, 900, 4], [1280, 720, 4], [1280, 720, 2], [960, 540, 2], [960, 540, 0]]
let step = 0
function size() { if (making) return; const wide = (canvas.clientWidth || innerWidth) * Math.min(devicePixelRatio || 1, 2), floor = wide < 900 ? 2 : wide < 1300 ? 1 : 0, [w, h, s] = STEPS[Math.max(step, floor)]; if (canvas.width === w && canvas.height === h && size.s === s) return; size.s = s; renderer.setSize(w, h, false); film.resize(w, h, s); setDetail(w, h) }

// ---- moving house: leave the last picture behind, take the canvas and the controls along
function move(i) {
  if (i === host) return
  if (host >= 0 && active) { const pic = stages[host].querySelector('.pic'), still = pic.querySelector('.still') || pic.insertBefore(Object.assign(document.createElement('canvas'), { className: 'still', width: 1280, height: 720 }), null); if (host === current) { paint(0); still.getContext('2d').drawImage(canvas, 0, 0, 1280, 720) } }
  host = i; stages[i].querySelector('.pic').append(canvas); stages[i].append(ui, show); ui.hidden = false; if (renderer) size()
}
// Put scene i on the canvas.
async function open(i) {
  if (i === current || making) return; stopTake()
  const mine = ++job, s = SCENES[i], first = current < 0; current = i; closePanels(); want = 0; if (!first) sound.hit('breeze', .3, 1.1)
  $('#title').textContent = s.title; $('#about').textContent = s.text; canvas.setAttribute('aria-label', s.alt + ' Interactive 3D scene.'); document.querySelectorAll('.pick').forEach(b => b.setAttribute('aria-current', +b.dataset.i === i)); music(); recorder.moved()
  const wait = active && host !== current && document.fullscreenElement ? new Promise(r => setTimeout(r, 300)) : null
  try {
    if (!built.has(i)) built.set(i, (async () => { canvas.style.visibility = 'hidden'; busy = true; $('#hint').hidden = false; $('#hint').textContent = 'Loading'; return (await s.load()).build() })())
    else if (!built.get(i).done) canvas.style.visibility = 'hidden'
    const scene = await built.get(i); built.get(i).done = true; await wait; if (mine !== job) return
    active = scene; scene.ready ||= (place(scene), advance(scene, 0), renderer.compileAsync(scene.scene, scene.camera)); await scene.ready; if (mine !== job) return
    turn.set(0, 0); turnTo.set(0, 0); zoom = zoomTo = 1; fade = 0; want = 1; canvas.style.visibility = ''; loaded()
  } catch (e) { console.error(e); built.delete(i); fail('This scene could not load. Reload the page to try again.') }
}
let busy = true
function loaded() { busy = false; if (!chosen) $('#hint').textContent = touch ? 'Tap for sound' : 'Click for sound'; else $('#hint').hidden = true }
function fail(text) { busy = false; canvas.style.visibility = 'hidden'; $('#hint').hidden = false; $('#hint').textContent = text }
addEventListener('bytes', e => { if (busy) $('#hint').textContent = `Loading ${Math.round(e.detail * 100)}%` })

// ---- one frame
function place(s) { const yaw = turn.x + lean.x * .07, pitch = turn.y - lean.y * .045, d = s.distance / zoom, l = s.look; s.camera.position.set(l.x + Math.sin(yaw) * Math.cos(pitch) * d, l.y + Math.sin(pitch) * d, l.z + Math.cos(yaw) * Math.cos(pitch) * d); s.camera.lookAt(l); s.camera.updateMatrixWorld() }
function advance(s, dt) { const t = pos % LOOP, k = clock(t, pos, SCENES[current].slug, dt); s.update(t, k, dt); return t }
function paint(dt) { const t = advance(active, dt); place(active); film.render(active.scene, active.camera, { ...active.grade, frame: Math.floor(t * 24), fade, jolt: active.jolt }) }
let prev = 0, slow = 0, count = 0, stalls = 0, frameNo = 0, held = false, last = ''
function frame(ms) {
  requestAnimationFrame(frame); const raw = (ms - prev) / 1000 || 0, dt = Math.min(.1, raw); prev = ms; if (document.hidden || making) return; if (taking && (!inView || now() - taking.at > recorder.LIMIT)) stopTake()
  if (playing && !held) { pos = (pos + dt) % BED; const heard = sound.on ? sound.time() : null; if (heard !== null) { let d = heard - pos; if (d > BED / 2) d -= BED; if (d < -BED / 2) d += BED; pos = Math.abs(d) > .08 ? heard : (pos + d * .08 + BED) % BED } }
  const t = pos % LOOP, clockText = `00:${String(Math.floor(t)).padStart(2, '0')} / 00:30`; if (inView && ++frameNo % 2 === 0) { $('.knob').style.left = t / LOOP * 100 + '%'; if (clockText !== last) { last = clockText; $('time').textContent = clockText; $('#line').setAttribute('aria-valuenow', Math.floor(t)) } }
  if (!active || !inView) return
  // Settle on a size the machine can hold.
  if (dt && raw < .1) { slow += dt; if (++count === 50) { if (slow / count > .0235 && step < STEPS.length - 1) { step = Math.max(step, STEPS.findIndex(s => s[0] === canvas.width && s[2] === size.s)) + 1; size() } slow = count = 0 } } else if (raw >= .1 && ++stalls % 12 === 0 && step < STEPS.length - 1) { step++; size() }
  const ease = k => 1 - Math.exp(-dt * k); lean.lerp(leanTo, ease(4)); turn.lerp(turnTo, ease(9)); zoom += (zoomTo - zoom) * ease(8); fade += (want - fade) * ease(want ? 4 : 11); wind += (blow - wind) * ease(5); blow *= Math.exp(-dt * 2.2)
  shared.wind.value = wind * .8 + .10 * Math.sin(t * Math.PI * 2 / LOOP * 3); if (aim.x < 5) { if (shared.pointer.value.x > 5) shared.pointer.value.copy(aim); shared.pointer.value.lerp(aim, ease(12)) } else shared.pointer.value.set(9, 9); shared.touches.value.forEach((v, i) => { v.z = now() - born[i] })
  if (taking) { const p = shared.pointer.value; taking.log.push([now() - taking.at, lean.x, lean.y, turn.x, turn.y, zoom, wind, p.x, p.y, aim.x, aim.y]); recorder.clock(now() - taking.at) }
  paint(dt)
}

// ---- recording. A take keeps what you did, not what you saw, so it can be drawn again at any size.
function startTake() { if (!active || making) return; if (!playing) setPlaying(true); closePanels(); $('#rec').focus({ preventScroll: true }); taking = { i: current, from: pos, skip: active.skip, at: now(), log: [], acts: [] }; recorder.taking(); wake() }
function stopTake() { if (!taking) return; const k = taking; taking = null; k.seconds = Math.min(recorder.LIMIT, now() - k.at); const good = k.seconds >= 1 && k.log.length > 3; if (good) takes[k.i] = k; recorder.taken(good); if (inView && k.i === current) { closePanels(); togglePanel($('#rec'), $('#reel')) } }
// Put the camera, the pointer and the presses where they were `t` seconds into the take.
function replay(k, t) {
  while (k.row < k.log.length - 2 && k.log[k.row + 1][0] <= t) k.row++
  const a = k.log[k.row], b = k.log[k.row + 1], f = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0] || 1))), at = n => a[n] + (b[n] - a[n]) * f, gone = n => a[n] > 5 || b[n] > 5
  lean.set(at(1), at(2)); turn.set(at(3), at(4)); zoom = at(5); wind = at(6); place(active); if (gone(7)) shared.pointer.value.set(9, 9); else shared.pointer.value.set(at(7), at(8)); active.point?.(gone(9) ? null : cast(at(9), at(10)))
  while (k.act < k.acts.length && k.acts[k.act].t <= t) { const p = k.acts[k.act++]; act(p.x, p.y); if (p.mark) marks.push({ x: p.x, y: p.y, wide: p.wide, at: t }) }
}
// The mark left by a press is part of the page, not the picture, so it is printed over each frame.
let marks = []
const bend = x => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (3 * (1 - m) ** 2 * m * .1 + 3 * (1 - m) * m * m * .2 + m ** 3 < x) a = m; else b = m } return 3 * (1 - a) ** 2 * a * .8 + 3 * (1 - a) * a * a + a ** 3 }
const pressed = t => { marks = marks.filter(m => t - m.at < .9); return marks.map(m => { const f = (t - m.at) / .9, k = bend(f); return [m.x, m.y, m.wide * (.15 + k), f < .45 ? 1 - .15 * bend(f / .45) : .85 * (1 - bend((f - .45) / .55)), (-50 + 64 * k) * Math.PI / 180] }) }
function inked() { const c = Object.assign(document.createElement('canvas'), { width: 640, height: 640 }), g = c.getContext('2d'); g.setTransform(4, 0, 0, 4, 320, 320); g.fill(new Path2D(stamp.match(/ d="([^"]+)"/)[1])); return c }
async function shoot({ what, size: tall, fps, sound: loud }, step, stopped) {
  const s = active, k = what === 'take' ? takes[current] : null, seconds = k ? k.seconds : LOOP, from = k ? k.from : 0, kept = { pos, skip: s.skip }, view = [turn.x, turn.y, zoom], slug = SCENES[current].slug, gl = renderer.getContext()
  const calmAir = () => { aim.set(9, 9); shared.pointer.value.set(9, 9); s.point?.(null); wind = blow = 0; born.fill(-99); shared.touches.value.forEach(v => v.set(9, 9, 99, 0)); marks = [] }
  const air = t => { shared.wind.value = wind * .8 + .10 * Math.sin(t % LOOP * Math.PI * 2 / LOOP * 3); shared.touches.value.forEach((v, i) => { v.z = now() - born[i] }) }
  making = true; root.classList.add('making'); document.querySelectorAll('#ui .top button:not(#rec), #ui .low').forEach(e => { e.inert = true }); sound.ctx?.suspend(); wake()
  try {
    return await make({ size: tall, fps, seconds, step, stopped, music: loud ? () => sound.render({ scene: slug, from, seconds, hits: k ? k.acts.map(a => [a.t, ...a.sound]) : [], edge: k ? .15 : .012 }) : null,
      async begin(w, h) {
        while (gl.getError() && !gl.isContextLost()); film.openPrint(w, h, inked()); setDetail(w, h); let fits = false; for (const n of [4, 2, 0]) { film.resize(w, h, n); place(s); film.print(s.scene, s.camera, s.grade, []); if (gl.isContextLost()) break; if (!gl.getError()) { fits = true; break } } if (!fits) throw new Error('memory')
        // Run the scene up to the first frame, so the end of the loop meets its start.
        tick = 0; calmAir(); s.reset(k ? k.skip : 0); lean.set(0, 0); turn.set(view[0], view[1]); zoom = view[2]; if (k) k.row = k.act = 0
        const lead = k ? 10 : LOOP; for (let i = 0; i < lead * 30; i++) { const t = (from - lead + i / 30 + BED) % (k ? BED : LOOP); pos = t; air(t); advance(s, 1 / 30); if (i % 60 === 0) { await breathe(); if (stopped()) return } }
      },
      draw(n) { const t = n / fps; if (gl.isContextLost()) throw new Error('memory'); tick = 1000 + t; if (k) replay(k, t); pos = (from + t) % BED; air(pos); const at = advance(s, 1 / fps); place(s); if (n % 8 === 0) $('.knob').style.left = at / LOOP * 100 + '%'; return film.print(s.scene, s.camera, { ...s.grade, frame: Math.floor(at * 24 + 1e-6), fade: 1, jolt: s.jolt }, pressed(t)) } })
  } finally {
    tick = null; making = false; film.closePrint(); calmAir(); s.reset(kept.skip); pos = kept.pos; turn.set(view[0], view[1]); turnTo.set(view[0], view[1]); lean.set(0, 0); leanTo.set(0, 0); zoom = zoomTo = view[2]; root.classList.remove('making'); document.querySelectorAll('#ui [inert]').forEach(e => { e.inert = false }); size.s = -1; if (active) size(); if (playing) resume(); settle()
  }
}

// ---- pointer: stir, press, or drag to look around
const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2] }, CURSORS = [cursor(false), cursor(true)]
canvas.style.cursor = CURSORS[0]; let slot = 0, down = null, before = [0, 0]
const cast = (x, y) => { ray.setFromCamera(new THREE.Vector2(x, y), active.camera); return ray }
function ripple(x, y, force) { const i = slot++ % 8; shared.touches.value[i].set(x, y, 0, force); born[i] = now() }
// Press the scene at x, y. Returns the sound it makes.
function act(x, y) { ripple(x, y, 1.1); active.point?.(cast(x, y)); const r = active.press(ray); return [r.sound, r.sound === 'thump' ? .9 : r.sound === 'bell' ? .16 : .34, r.sound === 'bell' ? .6 + Math.max(0, y) * .3 : 1, x * .6] }
function leave(e) { if (calm) return; const r = canvas.getBoundingClientRect(), d = document.createElement('div'); d.className = 'stamp'; d.innerHTML = stamp; d.style.left = e.clientX - r.left + 'px'; d.style.top = e.clientY - r.top + 'px'; canvas.after(d); d.onanimationend = () => d.remove() }
canvas.addEventListener('pointermove', e => {
  if (!active) return; const [x, y] = at(e), dx = x - before[0]; before = [x, y]
  if (down) { down.far = Math.max(down.far, Math.hypot(e.clientX - down.x, e.clientY - down.y)); if (down.far > 6) { if (!down.drag) { down.drag = true; try { canvas.setPointerCapture(e.pointerId) } catch {} } turnTo.set(Math.max(-.62, Math.min(.62, down.yaw - (e.clientX - down.x) / canvas.clientWidth * 1.9)), Math.max(-.20, Math.min(.36, down.pitch + (e.clientY - down.y) / canvas.clientHeight * 1.0))); return } }
  if (Math.abs(dx) < .8) blow = Math.max(-1, Math.min(1, blow + dx * 2.2)); aim.set(x, y); if (e.pointerType !== 'touch') leanTo.set(x, y); active.point?.(cast(x, y)); canvas.style.cursor = CURSORS[+active.hover(ray)]
})
canvas.addEventListener('pointerdown', e => { if (!active) return; if (!root.classList.contains('bare')) wake(); down = { x: e.clientX, y: e.clientY, yaw: turnTo.x, pitch: turnTo.y, far: 0 }; const [x, y] = at(e); before = [x, y]; aim.set(x, y) })
canvas.addEventListener('pointerup', e => {
  const d = down; down = null; if (!d || d.drag || !active) return away(e); closePanels(); firstSound(); const [x, y] = at(e); leave(e); const heard = act(x, y); sound.hit(...heard); taking?.acts.push({ t: now() - taking.at, x, y, sound: heard, mark: !calm, wide: 120 / canvas.clientWidth }); away(e)
})
canvas.addEventListener('dblclick', () => { turnTo.set(0, 0); zoomTo = 1 })
const away = e => { if (e?.pointerType === 'touch') { aim.set(9, 9); active?.point?.(null) } }
canvas.addEventListener('pointercancel', e => { down = null; away(e) }); canvas.addEventListener('pointerleave', () => { if (down?.drag) return; aim.set(9, 9); leanTo.set(0, 0); active?.point?.(null) })
canvas.addEventListener('wheel', e => { if (!document.fullscreenElement && !e.ctrlKey) return; e.preventDefault(); zoomTo = Math.max(.9, Math.min(1.7, zoomTo * Math.exp(-e.deltaY * .0012))) }, { passive: false })
addEventListener('pluck', e => sound.hit('bell', .09, 2 ** ([12, 10, 7, 5, 3, 0][Math.floor(e.detail * 6) % 6] / 12)))

// ---- the 30 second line
const line = $('#line')
function seek(t) { stopTake(); pos = Math.floor(pos / LOOP) * LOOP + Math.max(0, Math.min(LOOP - .01, t)); if (sound.sources && !held) sound.cue(pos) }
const slide = e => { const r = line.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * LOOP) }
line.addEventListener('pointerdown', e => { held = true; line.setPointerCapture(e.pointerId); active?.restart(); slide(e) }); line.addEventListener('pointermove', e => { if (held) slide(e) }); for (const n of ['pointerup', 'pointercancel']) line.addEventListener(n, () => { if (held) { held = false; seek(pos % LOOP) } })

// ---- controls
const label = (b, text) => { b.setAttribute('aria-label', text); b.title = text }
let chosen = false, quiet, idle
async function setSound(on) {
  chosen = true; const b = $('#sound'); b.setAttribute('aria-pressed', on); label(b, on ? 'Turn sound off (M)' : 'Turn sound on (M)'); if (!busy) $('#hint').hidden = true; if (!on) return sound.mute()
  try { await sound.enable(() => pos); if (!playing) sound.ctx.suspend() } catch (e) { console.error(e); b.setAttribute('aria-pressed', false); sound.on = false; say('Sound could not start') }
}
const firstSound = () => { if (!chosen) setSound(true) }
const resume = () => sound.ctx?.resume().then(() => { if (sound.sources) sound.cue(pos) })
function setPlaying(on) { if (!on) stopTake(); playing = on; const b = $('#play'); b.dataset.on = on; label(b, on ? 'Pause (Space)' : 'Play (Space)'); if (on) resume(); else sound.ctx?.suspend() }
function say(text) { const f = $('#feedback'); f.textContent = text; clearTimeout(quiet); quiet = setTimeout(() => { f.textContent = '' }, 1800) }
function wake() { root.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => { if (['#scenes', '#about', '#reel'].every(p => $(p).hidden) && playing && chosen && !taking && !making) root.classList.add('idle') }, 3600) }
function hideUI(hide) { root.classList.toggle('bare', hide); show.hidden = !hide; (hide ? show : $('#hide')).focus({ preventScroll: true }) }
const PANELS = [['#browse', '#scenes'], ['#info', '#about'], ['#rec', '#reel']]
function closePanels() { for (const [button, panel] of PANELS) { $(panel).hidden = true; $(button).setAttribute('aria-expanded', false) } }
const togglePanel = (button, panel) => { const open = panel.hidden; closePanels(); panel.hidden = !open; button.setAttribute('aria-expanded', open); if (open && panel.id === 'reel') recorder.open() }
const record = () => taking ? stopTake() : togglePanel($('#rec'), $('#reel'))
// In fullscreen the scenes swap in place. On the page you travel to the other stage.
function go(i) { if (making) return; i = (i + SCENES.length) % SCENES.length; closePanels(); if (document.fullscreenElement) open(i); else stages[i].scrollIntoView(instant) }
for (const [id, ...names] of [['sound', ['speaker'], ['mute', 'off'], ['waves', 'on']], ['play', ['pause', 'on'], ['play', 'off']], ['share', ['link']], ['full', ['full']], ['hide', ['hide']], ['prev', ['prev']], ['next', ['next']], ['info', ['info']]]) $('#' + id).innerHTML = icon(...names)
$('#browse').insertAdjacentHTML('afterbegin', icon(['scenes'])); $('#scenes').innerHTML = SCENES.map((s, i) => `<button class="pick" data-i="${i}"><img src="img/${s.slug}.jpg" width="480" height="270" alt="">${s.title}</button>`).join(''); document.querySelectorAll('.pick').forEach(b => { b.onclick = () => go(+b.dataset.i) })
$('#sound').onclick = () => setSound(!sound.on); $('#play').onclick = () => setPlaying(!playing); $('#hide').onclick = () => hideUI(true); show.onclick = () => hideUI(false); $('#prev').onclick = () => go(current - 1); $('#next').onclick = () => go(current + 1); $('#browse').onclick = () => togglePanel($('#browse'), $('#scenes')); $('#info').onclick = () => togglePanel($('#info'), $('#about')); $('#rec').onclick = record
$('#rec').innerHTML = icon(['rec']).replace('</svg>', '<circle class="dot" cx="12" cy="12" r="4.2"/></svg>'); const recorder = reel({ scene: () => SCENES[current] || SCENES[0], take: () => takes[current], startTake, stopTake, shoot })
$('#share').onclick = async () => { const url = (LINK || location.href.split('#')[0]) + '#' + SCENES[current].slug; try { await navigator.clipboard.writeText(url); say('Link copied') } catch { say('Copy the link from the address bar') } }
$('#full').onclick = async () => { try { document.fullscreenElement ? await document.exitFullscreen() : await stages[host].requestFullscreen() } catch { say('Fullscreen is not available here') } }
document.addEventListener('fullscreenchange', () => { const on = !!document.fullscreenElement; label($('#full'), on ? 'Exit fullscreen' : 'Enter fullscreen'); size(); if (!on && !making) { zoomTo = 1; if (host !== current) { move(current); stages[current].scrollIntoView({ behavior: 'instant' }) } } })
// While you read between the scenes, the arrows go to the one ahead or the one behind.
const near = way => { if (inView || document.fullscreenElement) return current + way; const next = stages.findIndex(s => s.getBoundingClientRect().top > 0), ahead = next < 0 ? stages.length : next; return way > 0 ? ahead : ahead - 1 }
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return; const k = e.key.toLowerCase(), on = e.target.closest?.('button, a, input') && e.target, inside = $('#reel').contains(e.target)
  if (inside && k !== 'escape' && k !== 'r' || making && k !== 'r') return
  if (e.target === line && (k === 'arrowleft' || k === 'arrowright')) seek(pos % LOOP + (k === 'arrowright' ? 1 : -1))
  else if (k === 'arrowright') go(near(1)); else if (k === 'arrowleft') go(near(-1)); else if (SCENES[k - 1]) go(k - 1)
  else if (k === ' ' && !on && inView) setPlaying(!playing); else if (k === 'm') setSound(!sound.on); else if (k === 'h' && inView) hideUI(!root.classList.contains('bare')); else if (k === 'r' && inView) record(); else if (k === 'escape') { closePanels(); if (inside) $('#rec').focus(); if (root.classList.contains('bare')) hideUI(false); return } else return
  wake(); e.preventDefault()
})
addEventListener('pointermove', wake, { passive: true }); addEventListener('resize', () => film && size())
document.addEventListener('visibilitychange', () => { if (making) return; if (document.hidden) { stopTake(); sound.ctx?.suspend() } else if (playing) resume() })

// ---- which stage is on screen, and which music belongs to the part you are reading
const seen = SCENES.map(() => 0), music = () => { const last = stages.findLastIndex(s => s.getBoundingClientRect().top < innerHeight * .6); sound.enter(SCENES[inView ? current : Math.max(0, last)].slug, inView) }
function settle() {
  if (document.fullscreenElement || making) return
  const best = seen.indexOf(Math.max(...seen)); inView = seen[best] > .02 && (best === host || seen[best] > .12); if (seen[best] > .12 && (best !== host || best !== current)) { move(best); open(best) } if (current >= 0) music()
}
// What sits under the bar at the top does not count as seen.
const watch = new IntersectionObserver(list => { for (const e of list) seen[stages.indexOf(e.target)] = e.intersectionRatio; settle() }, { rootMargin: '-65px 0px 0px', threshold: [0, .03, .13, .3, .5, .8] })
const sections = new IntersectionObserver(() => { if (current >= 0 && !document.fullscreenElement) music() }, { rootMargin: '-55% 0px -40%' }); document.querySelectorAll('.band').forEach(b => sections.observe(b))

try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, depth: false, powerPreference: 'high-performance' }); film = new Film(renderer); $('#hint').textContent = 'Loading'
  await Promise.all([document.fonts.load('40px "Jacquard 24"'), document.fonts.load('500 40px "Hanken Grotesk"')]).catch(() => {})
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); active = null; fail('The graphics stopped. Reload the page to start them again.') })
  move(0); size(); setPlaying(playing); wake(); stages.forEach(s => watch.observe(s)); requestAnimationFrame(frame); sound.preload()
  // Fetch the other scenes and their figures while the first one plays. Each is built when you reach it.
  setTimeout(async () => { for (const s of SCENES) await s.load().catch(() => {}); fetch('models/close-data.json').then(r => r.arrayBuffer()).catch(() => {}) }, 4000)
} catch (e) { console.error(e); move(0); fail('The moving pictures need WebGL 2, which is off in this browser.') }
window.mejalism = { get pos() { return pos }, set pos(v) { pos = v; if (sound.sources) sound.cue(v) }, sound, get active() { return active }, get step() { return step }, set step(v) { step = v; size() }, get playing() { return playing }, get current() { return current }, get host() { return host }, get inView() { return inView }, size: () => [canvas.width, canvas.height, size.s], turn, recorder, takes, get making() { return making }, get taking() { return taking } }
