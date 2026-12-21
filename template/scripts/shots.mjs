// Screenshot scenes so the deck can be reviewed by eye.
//
//   npm run shots                     every scene, just before its time runs out
//   npm run shots -- numbers          one scene, by id or index
//   npm run shots -- world 1,3,5,8    one scene at several seconds: a filmstrip
//
// Output, at the deck's own format:
//   the whole deck   out/shots/NN-id.jpg       and out/shots/sheet.jpg
//   one scene        out/shots/<id>/NN-id@003.0s.jpg and out/shots/<id>/sheet.jpg
// A run replaces only its own folder's images. Shots are taken in real time, so a
// requested second is accurate to about a tenth of a second.
//
// The report lists console errors and elements that overflow the frame. It cannot see
// inside a <World> or a <Space>, which are meant to extend past the frame: check those
// by eye. It also runs the taste check (scripts/taste.mjs), which names the patterns
// that make a frame look generated: too many loud colours, multi-colour glows, frosted
// glass, wide-spaced or crushed type, and text too faint to read.
//
// Browser: npx playwright install chromium

import { build, preview } from 'vite'
import { chromium } from 'playwright'
import { spawnSync } from 'node:child_process'
import { mkdirSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import ffmpegStatic from 'ffmpeg-static'
import { findTaste } from './taste.mjs'

const OUT = join('out', 'shots')
const [only, timesArg] = process.argv.slice(2)
const times = timesArg ? timesArg.split(',').map(Number).sort((a, b) => a - b) : null
const BATCH = 6

await build({ logLevel: 'warn' })
const server = await preview({ preview: { port: 4174, strictPort: false } })
const base = server.resolvedUrls.local[0].replace(/\/$/, '')
// 3D scenes are drawn on the graphics card where there is one; without this a headless
// browser draws them on the processor, at well under half the frame rate.
// GPU=0 turns it off, GPU=1 forces it on (it is off by default on Linux servers).
const gpu = (process.env.GPU ?? (process.platform === 'linux' ? '0' : '1')) === '1'
const browser = await chromium.launch({ args: gpu ? ['--use-gl=angle', '--ignore-gpu-blocklist'] : [] })

// Ask the deck for its format, and resolve the requested scene.
const probeContext = await browser.newContext()
const probe = await probeContext.newPage()
await probe.goto(`${base}/?clean${only === undefined ? '' : `&scene=${encodeURIComponent(only)}`}`, { waitUntil: 'load' })
await probe.waitForFunction(() => window.__gertie)
const frame = await probe.evaluate(() => window.__gertie.frame)
const count = Number(await probe.getAttribute('[data-scene]', 'data-scene-count'))
const chosen = Number(await probe.getAttribute('[data-scene]', 'data-scene'))
const ids = await probe.evaluate(() => window.__gertie.ids)
await probeContext.close()

if (only !== undefined && ids[chosen] !== only && String(chosen) !== only) {
  console.error(`✗ No scene "${only}". Scenes: ${ids.join(', ')}`)
  await browser.close()
  await server.httpServer.close()
  process.exit(1)
}
if (times?.some(Number.isNaN)) {
  console.error('✗ Give the seconds as numbers with commas and no spaces: npm run shots -- <id> 1,3,5')
  await browser.close()
  await server.httpServer.close()
  process.exit(1)
}

const context = await browser.newContext({ viewport: frame })
// The whole deck goes to out/shots; one scene goes to out/shots/<id>, so a filmstrip
// and the deck's sheet can be kept side by side. Only the folder being written is cleared.
const DIR = only === undefined ? OUT : join(OUT, ids[chosen])
mkdirSync(DIR, { recursive: true })
for (const f of readdirSync(DIR)) if (f.endsWith('.jpg')) rmSync(join(DIR, f))

// Elements that stick out of the frame. Parts marked data-bleed (a scrolling world, a
// 3D canvas) are meant to extend past it and are skipped, and so is anything that an
// ancestor inside the frame already clips.
const findOverflow = () => {
  // A scene slides in during its first half-second. A shot taken then is of a frame in
  // motion, so it is not judged.
  const scene = document.querySelector('[data-frame]').firstElementChild.getBoundingClientRect()
  if (Math.abs(scene.left) > 1 || Math.abs(scene.top) > 1) return []
  const out = (r) => r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1
  const clipped = (el) => {
    for (let p = el.parentElement; p && !p.hasAttribute('data-frame'); p = p.parentElement) {
      if (getComputedStyle(p).overflow !== 'visible' && !out(p.getBoundingClientRect())) return true
    }
    return false
  }
  return [...document.querySelectorAll('[data-frame] *')]
    .filter((el) => {
      if (el.closest('[data-bleed]')) return false
      const r = el.getBoundingClientRect()
      return r.width > 0 && r.height > 0 && out(r) && !clipped(el)
    })
    .slice(0, 3)
    .map((el) => (el.textContent || el.tagName).trim().slice(0, 40))
}

async function shoot(index) {
  const page = await context.newPage()
  const errors = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', (e) => errors.push(e.message))

  await page.goto(`${base}/?scene=${index}&clean`, { waitUntil: 'load' })
  await page.waitForSelector('[data-scene]')
  const began = Date.now()
  const id = await page.getAttribute('[data-scene]', 'data-scene-id')
  const dur = Number(await page.getAttribute('[data-scene]', 'data-scene-dur'))
  const name = `${String(index + 1).padStart(2, '0')}-${id}`

  const files = []
  const overflow = new Set()
  const taste = new Set()
  for (const at of times ?? [Math.max(0.5, dur - 0.3)]) {
    await page.waitForTimeout(Math.max(0, began + at * 1000 - Date.now()))
    for (const text of await page.evaluate(findOverflow)) overflow.add(text)
    for (const note of await page.evaluate(findTaste)) taste.add(note)
    const file = join(DIR, times ? `${name}@${at.toFixed(1).padStart(5, '0')}s.jpg` : `${name}.jpg`)
    await page.screenshot({ path: file, type: 'jpeg', quality: 85 })
    files.push(file)
  }
  await page.close()
  return { files, overflow: [...overflow], errors, taste: [...taste] }
}

const indexes = only === undefined ? [...Array(count).keys()] : [chosen]
const results = []
for (let i = 0; i < indexes.length; i += BATCH) {
  results.push(...await Promise.all(indexes.slice(i, i + BATCH).map(shoot)))
}

await browser.close()
await server.httpServer.close()

let problems = 0
let shots = 0
for (const r of results) {
  const notes = []
  if (r.overflow.length) notes.push(`overflows the frame: ${r.overflow.map((t) => `"${t}"`).join(', ')}`)
  if (r.errors.length) notes.push(`console errors: ${r.errors.slice(0, 2).join(' | ')}`)
  for (const t of r.taste) notes.push(`taste: ${t}`)
  problems += notes.length
  shots += r.files.length
  console.log(`${notes.length ? '✗' : '✓'} ${r.files.join(', ')}${notes.length ? `  — ${notes.join('; ')}` : ''}`)
}

if (shots > 1 && ffmpegStatic) {
  const wide = frame.width >= frame.height
  const cols = Math.min(shots, wide ? 3 : 5)
  const w = wide ? 640 : 360
  const h = Math.round((w * frame.height) / frame.width / 2) * 2
  const sheet = join(DIR, 'sheet.jpg')
  const ff = spawnSync(ffmpegStatic, [
    '-y', '-loglevel', 'error', '-pattern_type', 'glob', '-i', join(DIR, '[0-9]*.jpg'),
    '-vf', `scale=${w}:${h}:flags=lanczos,tile=${cols}x${Math.ceil(shots / cols)}:padding=6:color=white`,
    '-frames:v', '1', '-q:v', '4', sheet,
  ])
  if (ff.status === 0) console.log(`▸ contact sheet: ${sheet}`)
}

console.log(problems ? `\n${problems} problem(s) to fix.` : '\nEvery shot fits the frame, passes the taste check, and has no console errors.')
process.exit(problems ? 1 : 0)
