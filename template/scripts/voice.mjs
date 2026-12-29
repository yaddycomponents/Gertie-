// Your own recording as the film's voice.
//
//   npm run voice -- ~/Downloads/take-3.m4a       use this recording
//   npm run voice -- --breath 7.8:0.6 --breath 50.1:0.7
//                                                 hold 0.6 s at second 7.8, and so on
//   npm run voice -- --no-breaths                 as it was recorded
//   npm run voice                                 list its pauses again
//
// Times are the recording's own seconds. A breath is filled with the sound of the room,
// taken from the recording's quietest pause, so it is not a hole. Each run with --breath
// replaces the breaths before it.
//
// Writes public/audio/voice.wav, which the film plays, and src/voice.json, which gives it
// its length. The untouched recording is kept in voice/.

import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import ffmpeg from 'ffmpeg-static'

const RATE = 48000
const FADE = Math.round(0.03 * RATE)
const STEP = 0.02 // seconds of sound judged at a time
const fail = (message) => { console.error(`✗ ${message}`); process.exit(1) }

let given
try {
  given = parseArgs({ allowPositionals: true, options: { breath: { type: 'string', multiple: true }, 'no-breaths': { type: 'boolean' } } })
} catch (error) { fail(error.message) }
const { values, positionals: [file] } = given
const before = existsSync('src/voice.json') ? JSON.parse(readFileSync('src/voice.json', 'utf8')) : null
if (!file && !before) fail('Give your recording: npm run voice -- <file>')

const source = file ? resolve(file) : before.original
if (!existsSync(source)) fail(`no recording at ${source}`)
const read = spawnSync(ffmpeg, ['-v', 'error', '-i', source, '-vn', '-ar', String(RATE), '-ac', '1', '-f', 'f32le', '-'], { maxBuffer: 2 ** 31 - 1 })
if (read.status !== 0 || !read.stdout.length) fail(`could not read ${source} as sound\n  ${String(read.stderr).trim().split('\n').at(-1)}`)
const sound = new Float32Array(read.stdout.buffer.slice(read.stdout.byteOffset, read.stdout.byteOffset + read.stdout.length))
const long = sound.length / RATE

const breaths = values['no-breaths'] ? [] : values.breath
  ? values.breath.map((text) => {
    const [at, hold] = text.split(':').map(Number)
    if (!(at >= 0 && at < long && hold > 0)) fail(`--breath needs second:length inside the ${long.toFixed(2)} s recording, such as 7.8:0.6, not "${text}"`)
    return { at, for: hold }
  }).sort((a, b) => a.at - b.at)
  : file ? [] : before.breaths
if (new Set(breaths.map((b) => b.at)).size < breaths.length) fail('two breaths start at the same second: make them one')

// How loud each step is, and from that where nobody is speaking.
const size = Math.round(STEP * RATE)
const levels = Array.from({ length: Math.floor(sound.length / size) }, (_, n) => {
  let sum = 0
  for (let k = n * size; k < (n + 1) * size; k += 1) sum += sound[k] ** 2
  return 10 * Math.log10(sum / size + 1e-10)
})
const sorted = [...levels].sort((a, b) => a - b)
const [quiet, loud] = [0.05, 0.9].map((p) => sorted[Math.floor(sorted.length * p)] ?? -100)
const line = Math.min(loud - 12, quiet + (loud - quiet) * 0.35)
const pauses = []
for (let n = 0, from = null; n <= levels.length; n += 1) {
  const hushed = n < levels.length && levels[n] < line
  if (hushed && from === null) from = n
  if (!hushed && from !== null) {
    if ((n - from) * STEP >= 0.25) pauses.push({ from: from * STEP, to: n * STEP })
    from = null
  }
}

// The room: the quietest stretch of a pause, clear of the words at both ends.
function room() {
  let best = null
  for (const p of pauses) {
    const [a, b] = [Math.ceil(p.from / STEP) + 2, Math.floor(p.to / STEP) - 2]
    const steps = Math.min(b - a, 30)
    if (steps < 8) continue
    for (let n = a; n + steps <= b; n += 1) {
      const level = Math.max(...levels.slice(n, n + steps))
      // A longer stretch repeats less often, so it may be a little louder.
      const score = level - steps * 0.2
      if (!best || score < best.score) best = { score, from: n * size, to: (n + steps) * size }
    }
  }
  return best && sound.subarray(best.from, best.to)
}

// Two sounds run into each other over FADE samples.
function join2(a, b) {
  if (!a.length) return b
  if (!b.length) return a
  const fade = Math.min(FADE, a.length, b.length)
  const out = new Float32Array(a.length + b.length - fade)
  out.set(a.subarray(0, a.length - fade))
  out.set(b, a.length - fade)
  for (let n = 0; n < fade; n += 1) {
    const turn = (n / fade) * (Math.PI / 2)
    out[a.length - fade + n] = a[a.length - fade + n] * Math.cos(turn) + b[n] * Math.sin(turn)
  }
  return out
}

let voice = new Float32Array(0)
let from = 0
const tone = breaths.length ? room() : null
for (const { at, for: hold } of breaths) {
  const cut = Math.round(at * RATE)
  voice = join2(voice, sound.subarray(from, cut))
  // Each join overlaps by one fade, so the breath is made that much longer.
  const need = Math.round((at + hold) * RATE) - cut + FADE * (voice.length ? 2 : 1)
  let air = tone ?? new Float32Array(need)
  // Every other copy runs backwards, so the ends that meet are alike.
  for (let n = 1; air.length < need; n += 1) air = join2(air, n % 2 ? tone.slice().reverse() : tone)
  voice = join2(voice, air.subarray(0, need))
  from = cut
}
voice = join2(voice, sound.subarray(from))

mkdirSync('public/audio', { recursive: true })
const out = join('public', 'audio', 'voice.wav')
const wrote = spawnSync(ffmpeg, ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', out], { input: Buffer.from(voice.buffer, voice.byteOffset, voice.byteLength) })
if (wrote.status !== 0) fail(`could not write ${out}: ${wrote.stderr}`)

let original = before?.original
if (file) {
  original = `voice/original${extname(source).toLowerCase()}`
  mkdirSync('voice', { recursive: true })
  if (resolve(original) !== source) {
    copyFileSync(source, original)
    for (const f of readdirSync('voice')) if (/^original\.\w+$/.test(f) && `voice/${f}` !== original) rmSync(join('voice', f))
  }
}
const length = Math.round((voice.length / RATE) * 1000) / 1000
writeFileSync('src/voice.json', `${JSON.stringify({ src: '/audio/voice.wav', length, original, breaths }, null, 2)}\n`)

console.log(`✓ ${out} — ${length.toFixed(2)} s${breaths.length ? `: ${long.toFixed(2)} s of recording and ${breaths.length} breath${breaths.length > 1 ? 's' : ''}` : ''}`)
if (file && before?.breaths.length) console.log('! this is a new recording, so the breaths of the old one were dropped')
for (const { at } of breaths) {
  if (at === 0 || pauses.some((p) => at >= p.from - STEP && at <= p.to + STEP)) continue
  const near = pauses.toSorted((a, b) => Math.abs((a.from + a.to) / 2 - at) - Math.abs((b.from + b.to) / 2 - at))[0]
  console.log(`! the breath at ${at} s cuts into speech${near ? `; the nearest pause is ${near.from.toFixed(2)}–${near.to.toFixed(2)} s` : ''}`)
}
if (breaths.length && !tone) console.log('! no pause is long enough to take the sound of the room from, so the breaths are silent')
console.log(pauses.length ? `▸ pauses, in the recording's seconds:\n  ${pauses.map((p) => `${p.from.toFixed(2)}–${p.to.toFixed(2)}`).join('  ')}` : '▸ no pauses found')
