// Does part of the picture blink out for a frame or two? A canvas wiped as it changes size,
// or an image not loaded yet, leaves a blank that lasts 1/60 s: no still shows it, every
// viewer feels it. Run it on the recording.
//
//   npm run flash                  deck.mp4
//   npm run flash -- film.mp4      another recording
//
// Every frame is compared with the ones around it. A flash is an area that changes at once
// and comes straight back; things that only move are left alone. The frames around each one
// are saved in out/flash/, to be looked at: a flash can be meant.

import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import ffmpegStatic from 'ffmpeg-static'

const [COLS, ROWS] = [32, 18] // the frame is read as this many cells
const LONGEST = 6 // frames; anything longer is a scene, not a flash
const JUMP = 24 // how far a cell's colour has to go, of 255
const NEAR = 8 // and how close to where it was it has to come back
const AREA = 0.04 // the share of the frame that has to do it together: more than a subtitle changing
const APART = 0.5 // seconds between two flashes reported as two

const fail = (message) => { console.error(`✗ ${message}`); process.exit(1) }
const file = process.argv[2] ?? 'deck.mp4'
if (!existsSync(file)) fail(`no ${file}. Record the film first: npm run record`)
const FFMPEG = [ffmpegStatic, 'ffmpeg'].find((bin) => bin && spawnSync(bin, ['-version']).status === 0)
if (!FFMPEG) fail('no ffmpeg found (npm i -D ffmpeg-static)')

const read = spawnSync(FFMPEG, ['-nostdin', '-i', file, '-map', '0:v:0', '-vf', `scale=${COLS}:${ROWS}:flags=area,format=rgb24`, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], { maxBuffer: Infinity })
const fps = Number(read.stderr.toString().match(/([\d.]+) fps/)?.[1])
if (read.status !== 0 || !fps) fail(`${file} could not be read as a video`)

const CELLS = COLS * ROWS
const SIZE = CELLS * 3
const px = read.stdout
const total = Math.floor(px.length / SIZE)
// How far apart one cell's colour is in two frames. Before the first and after the last, not at all.
const apart = (m, n, cell) => {
  if (m < 0 || n < 0 || m >= total || n >= total) return 0
  const [a, b] = [m * SIZE + cell * 3, n * SIZE + cell * 3]
  return Math.max(Math.abs(px[a] - px[b]), Math.abs(px[a + 1] - px[b + 1]), Math.abs(px[a + 2] - px[b + 2]))
}

// The share of the frame that is different in frames i to i + long - 1 only.
function blink(i, long) {
  const [before, after] = [i - 1, i + long]
  let cells = 0
  for (let cell = 0; cell < CELLS; cell += 1) {
    if (apart(before, i, cell) < JUMP || apart(before, after, cell) > NEAR) continue
    let out = true
    for (let n = i + 1; n < after && out; n += 1) out = apart(before, n, cell) >= JUMP
    // Something passing through leaves other colours on its way in and out. A flash knows two:
    // the picture, and what it blinks to, however often it does it.
    for (const n of [before - 1, before - 2, after + 1, after + 2]) out &&= apart(before, n, cell) <= NEAR || apart(i, n, cell) <= NEAR
    if (out) cells += 1
  }
  return cells / CELLS
}

const found = []
for (let i = 1; i < total - 1; i += 1) {
  for (let long = 1; long <= LONGEST && i + long < total; long += 1) {
    const area = blink(i, long)
    if (area < AREA) continue
    const last = found.at(-1)
    if (last && (i - last.to) / fps < APART) { last.to = i + long; last.times += 1; last.area = Math.max(last.area, area) }
    else found.push({ from: i, to: i + long, times: 1, area })
    i += long
    break
  }
}

const clock = (frame) => `${Math.floor(frame / fps / 60)}:${((frame / fps) % 60).toFixed(2).padStart(5, '0')}`
const DIR = join('out', 'flash')
rmSync(DIR, { recursive: true, force: true })
if (found.length) mkdirSync(DIR, { recursive: true })
found.forEach((hit, n) => {
  const strip = join(DIR, `${String(n + 1).padStart(2, '0')}.jpg`)
  // From two frames before, so the first is the picture as it should be.
  const start = Math.max(0, hit.from - 2)
  spawnSync(FFMPEG, ['-nostdin', '-y', '-loglevel', 'error', '-ss', String(Math.max(0, (start - 0.5) / fps)), '-i', file, '-vf', 'scale=480:-2,tile=3x3:padding=6:color=white', '-frames:v', '1', '-update', '1', '-q:v', '4', strip])
  console.log(`✗ ${clock(hit.from)}  ${hit.times > 1 ? `${hit.times} times until ${clock(hit.to)}` : `${hit.to - hit.from} frame${hit.to - hit.from > 1 ? 's' : ''}`}, ${Math.round(hit.area * 100)}% of the picture → ${strip}`)
})
console.log(found.length ? `\n${found.length} flash${found.length > 1 ? 'es' : ''} to look at.` : `✓ ${total} frames, none of them flashes.`)
process.exit(found.length ? 1 : 0)
