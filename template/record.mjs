// Export the deck as an mp4, with its sound.
//
//   npm run record
//
//   OUT=deck.mp4   output file            FPS=30     output frame rate
//   GPU=0          draw 3D on the processor (the default on Linux)
//   HOLD=0         extra seconds a scene  TAIL=1000  extra milliseconds at the end
//   SILENT=1       leave the sound out
//
// Sound: each scene's `sfx` cues, `deck.music`, and any narration in out/vo/NN-<id>.mp3
// (from `npm run narrate`) are mixed in at their moments.
//
// The deck plays in a headless browser in real time while Chrome's screencast captures
// it, because Framer Motion's fades run on the compositor and cannot be stepped frame by
// frame. Every captured frame keeps its own timestamp, so the video holds true time even
// where the picture stood still, and the sound cues land where the scenes put them.
//
// ffmpeg is bundled (ffmpeg-static). Browser: npx playwright install chromium

import { build, preview } from 'vite'
import { chromium } from 'playwright'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import ffmpegStatic from 'ffmpeg-static'

const OUT = process.env.OUT || 'deck.mp4'
const FPS = Number(process.env.FPS || 30)
const TAIL = Number(process.env.TAIL || 1000) / 1000
const DIR = 'frames'
const VO = join('out', 'vo')

const FFMPEG = [ffmpegStatic, 'ffmpeg'].find((bin) => bin && spawnSync(bin, ['-version']).status === 0)
if (!FFMPEG) { console.error('✗ no ffmpeg found (npm i -D ffmpeg-static)'); process.exit(1) }

console.log('▸ building…')
await build({ logLevel: 'warn' })
const server = await preview({ preview: { port: 4173, strictPort: false } })
const base = server.resolvedUrls.local[0].replace(/\/$/, '')
// clean = no dots, no cursor; the deck waits, paused, until told to start
const url = `${base}/?clean${process.env.HOLD ? `&hold=${process.env.HOLD}` : ''}`

rmSync(DIR, { recursive: true, force: true })
mkdirSync(DIR, { recursive: true })

// 3D scenes are drawn on the graphics card where there is one; without this a headless
// browser draws them on the processor, at well under half the frame rate.
// GPU=0 turns it off, GPU=1 forces it on (it is off by default on Linux servers).
const gpu = (process.env.GPU ?? (process.platform === 'linux' ? '0' : '1')) === '1'
const browser = await chromium.launch({ args: gpu ? ['--use-gl=angle', '--ignore-gpu-blocklist'] : [] })
const context = await browser.newContext({ deviceScaleFactor: 1 })
const page = await context.newPage()
await page.goto(url, { waitUntil: 'load', timeout: 60000 })
await page.waitForFunction(() => window.__gertie)
const { width, height } = await page.evaluate(() => window.__gertie.frame)
await page.setViewportSize({ width, height })
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(800)

const client = await context.newCDPSession(page)
const frames = []
client.on('Page.screencastFrame', async (e) => {
  const file = `f${String(frames.length + 1).padStart(6, '0')}.jpg`
  frames.push({ file, ts: e.metadata.timestamp })
  writeFileSync(join(DIR, file), Buffer.from(e.data, 'base64'))
  try { await client.send('Page.screencastFrameAck', { sessionId: e.sessionId }) } catch { /* the session closed */ }
})
await client.send('Page.startScreencast', { format: 'jpeg', quality: 100, everyNthFrame: 1 })

// Start playback from the first scene; everything is timed from this instant.
const began = (await page.evaluate(() => window.__gertie.start())) / 1000
const { total, cues, music, starts } = await page.evaluate(() => ({
  total: window.__gertie.total, cues: window.__gertie.cues(), music: window.__gertie.music, starts: window.__gertie.starts,
}))
const length = total + TAIL
console.log(`▸ recording ${width}×${height}, ${length.toFixed(1)} s in real time…`)
await page.waitForTimeout(length * 1000)
await client.send('Page.stopScreencast')
await new Promise((r) => setTimeout(r, 300))
await browser.close()
await server.httpServer.close()

// Each frame is shown from its own timestamp until the next one arrives.
let kept = frames.filter((f) => f.ts >= began && f.ts < began + length)
if (kept.length < 2) kept = frames
const list = ['ffconcat version 1.0']
kept.forEach((f, n) => {
  const from = n === 0 ? began : f.ts
  const to = n === kept.length - 1 ? began + length : kept[n + 1].ts
  list.push(`file '${f.file}'`, `duration ${Math.max(0.001, to - from).toFixed(5)}`)
})
list.push(`file '${kept[kept.length - 1].file}'`)
writeFileSync(join(DIR, 'list.txt'), list.join('\n'))
console.log(`▸ ${kept.length} frames (${(kept.length / length).toFixed(1)} a second) → ${FPS} fps`)

// The soundtrack: every cue delayed to its moment, over the music bed if there is one.
const file = (src) => (src.startsWith(VO) ? src : join('public', src.replace(/^\//, '')))
// Narration from `npm run narrate`: out/vo/NN-<id>.mp3 starts 0.4 s into its scene.
const spoken = existsSync(VO)
  ? starts.flatMap((s) => readdirSync(VO).filter((f) => f.endsWith(`-${s.id}.mp3`)).map((f) => ({ t: s.t + 0.4, src: join(VO, f), gain: 1 })))
  : []
const sounds = process.env.SILENT ? [] : [...cues, ...spoken].filter((c) => existsSync(file(c.src)))
const bed = !process.env.SILENT && music && existsSync(file(music.src)) ? music : null
const inputs = []
const graph = []
sounds.forEach((c, n) => {
  inputs.push('-i', file(c.src))
  graph.push(`[${n + 1}:a]aformat=channel_layouts=stereo,adelay=${Math.round(c.t * 1000)}:all=1,volume=${c.gain}[a${n}]`)
})
if (bed) {
  const fade = bed.fade ?? 1.2
  inputs.push('-stream_loop', '-1', '-i', file(bed.src))
  graph.push(`[${sounds.length + 1}:a]aformat=channel_layouts=stereo,volume=${bed.gain ?? 0.3},atrim=0:${length},afade=t=out:st=${length - fade}:d=${fade}[a${sounds.length}]`)
}
const tracks = sounds.length + (bed ? 1 : 0)
if (tracks) {
  const mixed = Array.from({ length: tracks }, (_, n) => `[a${n}]`).join('')
  graph.push(`${mixed}amix=inputs=${tracks}:normalize=0:duration=longest,alimiter=limit=0.95,apad,atrim=0:${length}[audio]`)
}

const ff = spawnSync(FFMPEG, [
  '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(DIR, 'list.txt'), ...inputs,
  '-filter_complex', [`[0:v]fps=${FPS},scale=${width}:${height}:flags=lanczos,format=yuv420p[video]`, ...graph].join(';'),
  '-map', '[video]', ...(tracks ? ['-map', '[audio]', '-c:a', 'aac', '-b:a', '192k'] : ['-an']),
  '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', '-t', String(length), '-movflags', '+faststart', OUT,
], { stdio: 'inherit' })

rmSync(DIR, { recursive: true, force: true })
if (ff.status !== 0) { console.error('✗ ffmpeg failed'); process.exit(1) }
console.log(`✓ ${OUT} — ${width}×${height}, ${length.toFixed(1)} s, ${tracks ? `${cues.length} sound cues${spoken.length ? `, ${spoken.length} narration clip${spoken.length > 1 ? "s" : ""}` : ''}${bed ? ' + music' : ''}` : 'silent'}`)
process.exit(0)
