// Export the deck as an mp4, with its sound.
//
//   npm run record
//   npm run record -- --scene numbers          one scene
//   npm run record -- --from 12 --to 20        a stretch of the film, in seconds
//   npm run record -- --fps 30 --out small.mp4
//
//   --out deck.mp4   output file        --fps 60      frames a second (deck.fps if not given)
//   --workers 4      browsers at once   --tail 1000   extra milliseconds at the end
//   --hold 0         extra seconds a scene            --silent   leave the sound out
//   --no-subtitles   leave the subtitles out of the picture
//
// OUT, FPS, WORKERS, TAIL, HOLD and SILENT=1 do the same from the environment. GPU=0
// draws 3D on the processor (the default on Linux).
//
// The deck's clock is stopped and moved one frame at a time (src/engine/virtual-time.js),
// so every frame is exact however long it takes to draw. Scenes are shared out between
// several browsers; the picture does not depend on how many.
//
// Sound: each scene's `sfx` cues, `deck.music`, and any narration in out/vo/NN-<id>.mp3
// (from `npm run narrate`) are mixed in at their moments, over your own recording if the
// film has one (`npm run voice`).
//
// Subtitles (`deck.subtitles`) are also saved beside the mp4, as deck.subtitles.srt.
//
// ffmpeg is bundled (ffmpeg-static). Browser: npx playwright install chromium

import { spawnSync } from 'node:child_process'
import { existsSync, linkSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import ffmpegStatic from 'ffmpeg-static'
import { openFilm } from './scripts/film.mjs'

const fail = (message) => { console.error(`✗ ${message}`); process.exit(1) }
const text = { type: 'string' }
let args
try {
  args = parseArgs({ options: { out: text, fps: text, workers: text, tail: text, hold: text, scene: text, from: text, to: text, silent: { type: 'boolean' }, 'no-subtitles': { type: 'boolean' } } }).values
} catch (error) { fail(error.message) }

const env = process.env
const number = (name, fallback) => {
  const given = args[name] ?? env[name.toUpperCase()]
  if (given === undefined || given === '') return fallback
  const value = Number(given)
  if (!Number.isFinite(value) || value < 0) fail(`--${name} needs a number, not "${given}"`)
  return value
}
const OUT = args.out ?? (env.OUT || 'deck.mp4')
const SILENT = args.silent || Boolean(env.SILENT)
const TAIL = number('tail', 1000) / 1000
const WORKERS = Math.max(1, Math.floor(number('workers', Math.min(4, Math.ceil(availableParallelism() / 2)))))
const asked = { fps: number('fps'), hold: number('hold'), from: args.from && number('from'), to: args.to && number('to') }
if (asked.fps === 0) fail('--fps must be above 0')
const DIR = 'frames'
const VO = join('out', 'vo')

const FFMPEG = [ffmpegStatic, 'ffmpeg'].find((bin) => bin && spawnSync(bin, ['-version']).status === 0)
if (!FFMPEG) fail('no ffmpeg found (npm i -D ffmpeg-static)')

console.log('▸ building…')
const deck = await openFilm({ ...(asked.fps && { fps: asked.fps }), ...(asked.hold && { hold: asked.hold }), ...(args['no-subtitles'] && { nosubs: '' }) })
const first = await deck.newPage()
const { frame: { width, height }, fps: FPS, total, music, voice, subtitles, starts, cues } = first.film

// What to export, in seconds of the film and then in whole frames.
const stop = async (message) => { await deck.close(); fail(message) }
if (voice && asked.hold) await stop('--hold would pull the pictures away from your recording')
if (voice && !SILENT && !existsSync(join('public', voice.src))) await stop(`your recording is missing at public${voice.src}: run npm run voice again`)
if (voice && voice.length > total + 0.05) console.log(`! your recording is ${voice.length.toFixed(1)} s and the scenes last ${total.toFixed(1)} s, so its end is cut off`)
const scene = args.scene === undefined ? null : starts.find((s, n) => s.id === args.scene || String(n) === args.scene)
if (scene === undefined) await stop(`No scene "${args.scene}". Scenes: ${starts.map((s) => s.id).join(', ')}`)
const from = scene ? scene.t : asked.from ?? 0
const to = scene ? scene.t + scene.len : Math.min(asked.to ?? Infinity, total + TAIL)
const firstFrame = (t) => Math.ceil(t * FPS - 1e-4)
const a = firstFrame(from)
const b = firstFrame(to)
if (b <= a) await stop(`nothing to record between ${from} s and ${to} s`)
const begins = a / FPS
const length = (b - a) / FPS

// One job per scene; the longest go first so no browser is left with one at the end.
const jobs = starts
  .map((s, n) => ({
    scene: n,
    a: Math.max(a, firstFrame(s.t)),
    b: Math.min(b, n === starts.length - 1 ? Infinity : firstFrame(starts[n + 1].t)),
  }))
  .filter((j) => j.b > j.a)
  .sort((x, y) => (y.b - y.a) - (x.b - x.a))

rmSync(DIR, { recursive: true, force: true })
mkdirSync(DIR, { recursive: true })
const name = (n) => join(DIR, `f${String(n - a).padStart(6, '0')}.png`)
const count = Math.min(WORKERS, jobs.length)
console.log(`▸ recording ${width}×${height}, ${length.toFixed(1)} s, ${b - a} frames at ${FPS} fps in ${count} browser${count > 1 ? 's' : ''}…`)

const began = Date.now()
const errors = new Set()
let done = 0
let shown = 0
async function work(view) {
  const client = await view.page.context().newCDPSession(view.page)
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    await view.page.evaluate((n) => window.__gertie.player.cue(n), job.scene)
    let last = null
    for (let n = job.a; n < job.b; n += 1) {
      const showing = await view.page.evaluate(async (k) => {
        await window.__gertie.player.to(k)
        return document.querySelector('[data-scene]').dataset.scene
      }, n)
      if (Number(showing) !== job.scene) throw new Error(`frame ${n} shows "${starts[showing].id}" where "${starts[job.scene].id}" belongs`)
      const { data } = await client.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true })
      // A picture that did not change is the same file again, not another copy.
      if (last?.data === data) linkSync(last.file, name(n))
      else { writeFileSync(name(n), Buffer.from(data, 'base64')); last = { data, file: name(n) } }
      done += 1
      const tenth = Math.floor((done / (b - a)) * 10)
      if (tenth > shown) { shown = tenth; console.log(`  ${tenth * 10}%`) }
    }
  }
  view.errors.forEach((e) => errors.add(e))
}
try {
  await Promise.all(Array.from({ length: count }, async (_, n) => work(n ? await deck.newPage() : first)))
} catch (error) {
  await stop(`recording stopped: ${error.message}`)
}
await deck.close()
if (process.env.KEEP_FRAMES !== '1') process.on('exit', () => rmSync(DIR, { recursive: true, force: true }))
if (errors.size) console.log(`! the page reported errors:\n  ${[...errors].slice(0, 5).join('\n  ')}`)
console.log(`▸ ${b - a} frames in ${((Date.now() - began) / 1000).toFixed(0)} s, encoding…`)

// The soundtrack: every cue delayed to its moment, over the music bed if there is one.
const file = (src) => (src.startsWith(VO) ? src : join('public', src.replace(/^\//, '')))
// Narration from `npm run narrate`: out/vo/NN-<id>.mp3 starts 0.4 s into its scene.
const spoken = existsSync(VO)
  ? starts.flatMap((s) => readdirSync(VO).filter((f) => f.endsWith(`-${s.id}.mp3`)).map((f) => ({ t: s.t + 0.4, src: join(VO, f), gain: 1 })))
  : []
// Mixed in the film's own time; the exported stretch is cut out of the finished mix.
const ends = begins + length
const sounds = SILENT ? [] : [...(voice ? [{ t: 0, src: voice.src, gain: voice.gain ?? 1 }] : []), ...cues, ...spoken].filter((c) => c.t < ends && existsSync(file(c.src)))
const bed = !SILENT && music && existsSync(file(music.src)) ? music : null
const inputs = []
const graph = []
sounds.forEach((c, n) => {
  inputs.push('-i', file(c.src))
  graph.push(`[${n + 1}:a]aformat=channel_layouts=stereo,adelay=${Math.round(c.t * 1000)}:all=1,volume=${c.gain}[a${n}]`)
})
if (bed) {
  const fade = bed.fade ?? 1.2
  // Looped by a filter: ffmpeg's own -stream_loop never returns on a very short clip.
  inputs.push('-i', file(bed.src))
  graph.push(`[${sounds.length + 1}:a]aformat=channel_layouts=stereo,volume=${bed.gain ?? 0.3},aloop=loop=-1:size=2147483647,atrim=0:${ends},afade=t=out:st=${Math.max(0, ends - fade)}:d=${fade}[a${sounds.length}]`)
}
const heard = sounds.filter((c) => c.t >= begins && c.src !== voice?.src).length
const tracks = sounds.length + (bed ? 1 : 0)
if (tracks) {
  const mixed = Array.from({ length: tracks }, (_, n) => `[a${n}]`).join('')
  graph.push(`${mixed}amix=inputs=${tracks}:normalize=0:duration=longest,alimiter=limit=0.95,apad,atrim=${begins}:${ends},asetpts=PTS-STARTPTS[audio]`)
}

const ff = spawnSync(FFMPEG, [
  '-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(DIR, 'f%06d.png'), ...inputs,
  '-filter_complex', [`[0:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[video]`, ...graph].join(';'),
  '-map', '[video]', ...(tracks ? ['-map', '[audio]', '-c:a', 'aac', '-b:a', '192k'] : ['-an']),
  '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-t', String(length), '-movflags', '+faststart', OUT,
], { stdio: 'inherit' })

if (ff.status !== 0) fail('ffmpeg failed')
console.log(`✓ ${OUT} — ${width}×${height}, ${length.toFixed(1)} s, ${tracks ? `${heard} sound${heard === 1 ? '' : 's'}${voice ? ' + your voice' : ''}${bed ? ' + music' : ''}` : 'silent'}`)

// The same subtitles as a file, for a player or YouTube.
const lines = subtitles.filter((c) => c.to > begins && c.from < ends)
if (lines.length) {
  const stamp = (t) => {
    const ms = Math.round(Math.min(Math.max(t - begins, 0), length) * 1000)
    const two = (n) => String(Math.floor(n)).padStart(2, '0')
    return `${two(ms / 3600000)}:${two((ms / 60000) % 60)}:${two((ms / 1000) % 60)},${String(ms % 1000).padStart(3, '0')}`
  }
  // Not deck.srt: that may be the file these were read from.
  const srt = `${OUT.replace(/\.[^./\\]*$/, '')}.subtitles.srt`
  writeFileSync(srt, lines.map((c, n) => `${n + 1}\n${stamp(c.from)} --> ${stamp(c.to)}\n${c.text}\n`).join('\n'))
  console.log(`✓ ${srt} — ${lines.length} subtitle${lines.length === 1 ? '' : 's'}`)
}
process.exit(0)
