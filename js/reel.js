// The record panel: pick what to film, make it, save it.
import { choices, voices, megabytes, canSave, save } from './record.js'
const $ = s => document.querySelector(s), NAMES = { 1080: '1080p', 2160: '4K' }, LIMIT = 60
const many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
const left = s => s < 55 ? `about ${Math.max(5, Math.ceil(s / 5) * 5)} seconds left` : `about ${many(Math.round(s / 60) || 1, 'minute')} left`
const WHY = { declined: 'Not saved. The video is still here if you want it.', rate_limited: 'Claude is still busy with the last save. Wait a few seconds and press Save again.', too_large: 'This file is too big for this app. Try 1080p or 30 frames.', host_unavailable: 'This app can’t save files. Open the page in a browser on a computer.' }
// player: { scene(), take(), startTake(), stopTake(), shoot(options, step, stopped) }
export function reel(player) {
  const panel = $('#reel'), note = $('#reel-note'), main = $('#reel-main'), second = $('#reel-second'), bar = $('#reel-bar'), roll = $('#roll'), rec = $('#rec'), pick = name => panel.querySelector(`[name=${name}]:checked`).value
  let state = 'idle', done = null, stop = false, trouble = '', blocked = false, began = 0, part = 0, turn = 0
  const options = () => ({ what: pick('what'), size: +pick('size'), fps: +pick('fps'), sound: pick('sound') === 'on' })
  async function draw() {
    const mine = ++turn, o = options(), take = player.take(), wantsTake = o.what === 'take' && !take, seconds = o.what === 'take' ? take?.seconds || 0 : 30
    rec.dataset.state = state; rec.setAttribute('aria-label', state === 'taking' ? 'Stop recording (R)' : 'Record a video (R)'); rec.title = rec.getAttribute('aria-label')
    panel.querySelectorAll('input').forEach(i => { i.disabled = state === 'making' }); bar.hidden = state !== 'making'; main.hidden = state === 'making'; main.disabled = false; second.hidden = true; if (state !== 'taking') roll.textContent = state === 'done' ? 'Video ready' : ''
    if (state === 'making') { second.hidden = false; second.textContent = 'Cancel'; return progress() }
    if (state === 'done') { main.textContent = 'Save the video'; note.textContent = trouble || `Ready. ${NAMES[done.size]}, ${many(Math.round(done.seconds), 'second')}, ${Math.max(1, Math.round(done.blob.size / 1e6))} MB.${done.kind === 'vp9' || done.kind === 'av1' || done.voice === 'opus' ? ' This browser can’t write the most common format, so some players need VLC for this file.' : ''}${done.wanted && !done.voice ? ' It has no sound, because this browser can’t write any.' : ''}`; return }
    if (wantsTake) { main.textContent = 'Start recording'; note.textContent = trouble || 'Drag, press and stir the scene for up to a minute. The controls stay out of the video.'; return }
    main.textContent = 'Make the video'; if (o.what === 'take') { second.hidden = false; second.textContent = 'Record again' }
    if (trouble) { note.textContent = trouble; return }
    note.textContent = `${o.what === 'take' ? 'Your take, ' + many(Math.round(seconds), 'second') : '30 seconds, from the angle on screen'}. MP4, up to ${megabytes(o.size, o.fps, seconds)} MB.`
    const list = await choices(o.size, o.fps); if (mine !== turn) return
    if (blocked) { main.disabled = true; note.textContent = 'This view can’t save files. Open the page on claude.ai in a browser.' }
    else if (!list.length) { main.disabled = true; const other = o.size > 1080 || o.fps > 30; note.textContent = other ? `This browser can’t write ${NAMES[o.size]} at ${o.fps} frames a second. Choose a smaller setting.` : 'This browser can’t write video. Try a current version of Chrome, Edge or Safari.' }
  }
  function progress() { const gone = (performance.now() - began) / 1000, percent = Math.floor(part * 100); bar.style.setProperty('--part', part); bar.setAttribute('aria-valuenow', percent); roll.textContent = percent + '%'; note.textContent = part > .012 && gone > 2 ? `Drawing every frame, ${left(gone / part * (1 - part))}. Keep this page open.` : 'Getting ready. Keep this page open.' }
  async function film() {
    const o = options(), take = player.take(), seconds = o.what === 'take' ? take.seconds : 30; let shown = 0; state = 'making'; stop = false; trouble = ''; done = null; part = 0; began = 0; draw(); second.focus({ preventScroll: true }); let lock; navigator.wakeLock?.request('screen').then(l => { lock = l }, () => {})
    try {
      const got = await player.shoot(o, p => { began ||= performance.now(); part = p; if (performance.now() - shown > 250) { shown = performance.now(); progress() } }, () => stop)
      if (got) { done = { ...got, ...o, seconds, wanted: o.sound, name: `mejalism-corp-${player.scene().title.replaceAll(' ', '-')}${o.what === 'take' ? '-take' : ''}-${NAMES[o.size].toLowerCase()}.mp4` }; state = 'done' } else state = 'idle'
    } catch (e) { console.error(e); state = 'idle'; trouble = e.message === 'memory' ? `The graphics card has no room for ${NAMES[o.size]}. ${o.size > 1080 ? 'Try 1080p.' : 'Close other tabs and try again.'}` : `The video stopped before the end. ${o.size > 1080 ? 'Try again, or try 1080p.' : 'Try again.'}` }
    lock?.release().catch(() => {}); draw(); if (!panel.hidden) main.focus({ preventScroll: true })
  }
  main.onclick = async () => {
    if (state === 'done') { main.disabled = true; try { await save(done.blob, done.name); trouble = 'Saved. You can save it again or change a setting.' } catch (e) { trouble = WHY[e?.code] || 'Saving doesn’t work in this view. Open the page on claude.ai in a browser.' } return draw() }
    if (options().what === 'take' && !player.take()) return player.startTake(); film()
  }
  second.onclick = () => { if (state === 'making') { stop = true; note.textContent = 'Stopping.' } else player.startTake() }
  panel.addEventListener('change', () => { if (state === 'done') { state = 'idle'; done = null } trouble = ''; draw() })
  draw()
  return {
    LIMIT, get state() { return state }, get done() { return done },
    open() { canSave().then(ok => { blocked = !ok; if (!panel.hidden) draw() }); draw() },
    // The scene changed: takes belong to the scene they were made in.
    moved() { if (state === 'idle') { trouble = ''; draw() } },
    taking() { state = 'taking'; done = null; trouble = ''; roll.textContent = '0:00 / 1:00'; draw() },
    clock(s) { const text = `0:${String(Math.floor(s)).padStart(2, '0')} / 1:00`; if (roll.textContent !== text) roll.textContent = text },
    taken(kept) { state = 'idle'; trouble = kept ? '' : 'That was too short. Record for at least a second.'; panel.querySelector('[value=take]').checked = true; draw() },
  }
}
