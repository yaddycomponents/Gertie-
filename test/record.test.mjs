// The recorder's promise: a frame is the same picture however the film is shared out.
// Records the starter film with one browser, with three, and in part, and compares them.
//
//   npm test        (needs: npm ci in template/, and npx playwright install chromium)

import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readPng } from '../template/scripts/pixels.mjs'

const TEMPLATE = fileURLToPath(new URL('../template', import.meta.url))
const FPS = 6
const root = mkdtempSync(join(tmpdir(), 'gertie-test-'))
after(() => rmSync(root, { recursive: true, force: true }))

function project(name) {
  const dir = join(root, name)
  const skip = new Set(['node_modules', 'dist', 'frames', 'out'])
  cpSync(TEMPLATE, dir, { recursive: true, filter: (src) => !skip.has(basename(src)) })
  symlinkSync(join(TEMPLATE, 'node_modules'), join(dir, 'node_modules'))
  const edit = (file, from, to) => {
    const text = readFileSync(join(dir, file), 'utf8')
    assert.ok(text.includes(from), `${file} no longer contains ${from}`)
    writeFileSync(join(dir, file), text.replace(from, to))
  }
  // A wipe starts in the scene before its own, and the shortest music bed is the hardest.
  edit('src/scenes/index.js', "{ id: 'numbers',", "{ id: 'numbers', transition: 'wipe',")
  edit('src/deck.js', 'music: null', "music: { src: '/sfx/tick.wav', gain: 0.2 }")
  return dir
}

function record(dir, ...args) {
  return new Promise((resolve) => {
    const run = spawn(process.execPath, ['record.mjs', '--fps', String(FPS), ...args], { cwd: dir, env: { ...process.env, KEEP_FRAMES: '1' }, timeout: 300000 })
    let output = ''
    run.stdout.on('data', (d) => { output += d })
    run.stderr.on('data', (d) => { output += d })
    run.on('close', (code) => resolve({ code, output, dir }))
  })
}

const frames = ({ dir }) => readdirSync(join(dir, 'frames')).sort().map((f) => join(dir, 'frames', f))

// Equal, give or take what Chrome itself varies between two launches: a step of rounding in
// a colour, and letter widths, which it reads one of two ways and which can move the edges of
// a line of text by under a pixel. So each pixel has to lie within the range of the pixels
// touching it in the other picture, both ways round, give or take SLACK. On Linux a launch
// in sixty puts a whole word a fraction of a pixel aside: 60 runs of the "styles" scene left
// at most 8 pixels outside, where a missing or late picture leaves hundreds or thousands.
const SLACK = 16
const STRAY = 64
function same(a, b) {
  const [x, y] = [readFileSync(a), readFileSync(b)]
  if (x.equals(y)) return true
  const [p, q] = [readPng(x), readPng(y)]
  if (p.width !== q.width || p.height !== q.height) return false
  const near = (color, other, i, j) => {
    const around = []
    for (let v = Math.max(0, j - 1); v <= Math.min(p.height - 1, j + 1); v += 1) {
      for (let u = Math.max(0, i - 1); u <= Math.min(p.width - 1, i + 1); u += 1) around.push(other.rgb(u, v))
    }
    return color.every((c, n) => {
      const range = around.map((rgb) => rgb[n])
      return c >= Math.min(...range) - SLACK && c <= Math.max(...range) + SLACK
    })
  }
  let stray = 0
  for (let j = 0; j < p.height; j += 1) {
    for (let i = 0; i < p.width; i += 1) {
      const [c, d] = [p.rgb(i, j), q.rgb(i, j)]
      if (c.every((v, n) => Math.abs(v - d[n]) <= 1)) continue
      if (!near(c, q, i, j) || !near(d, p, i, j)) stray += 1
      if (stray > STRAY) return false
    }
  }
  return true
}

let one
let three
let part
const FROM = 36 // in the scene before the wipe
const TO = 39
before(async () => {
  [one, three, part] = await Promise.all([
    record(project('one'), '--workers', '1'),
    record(project('three'), '--workers', '3'),
    record(project('part'), '--from', String(FROM), '--to', String(TO)),
  ])
})

test('every export finishes, with no page errors', () => {
  for (const run of [one, three, part]) {
    assert.equal(run.code, 0, run.output)
    assert.ok(!run.output.includes('page reported errors'), run.output)
    assert.ok(existsSync(join(run.dir, 'deck.mp4')) && statSync(join(run.dir, 'deck.mp4')).size > 10000)
  }
})

test('one browser and three give the same frames', () => {
  const [a, b] = [frames(one), frames(three)]
  assert.equal(a.length, b.length)
  assert.deepEqual(a.map((f, n) => (same(f, b[n]) ? null : n)).filter((n) => n !== null), [])
})

test('a stretch of the film matches the same frames of the whole', () => {
  const whole = frames(one).slice(FROM * FPS, TO * FPS)
  const some = frames(part)
  assert.equal(some.length, whole.length)
  assert.deepEqual(some.map((f, n) => (same(f, whole[n]) ? null : n)).filter((n) => n !== null), [])
})

test('a hand-written loop runs once a frame, and a repeating timer keeps time', async () => {
  const dir = project('loop')
  writeFileSync(join(dir, 'src/scenes/index.js'), `
import { createElement, useEffect } from 'react'
window.seen = { frames: 0, turns: 0 }
setInterval(() => { window.seen.turns += 1 }, 40)
function Loop() {
  useEffect(() => {
    window.seen = { frames: 0, turns: 0 }
    let id
    const frame = () => { window.seen.frames += 1; id = requestAnimationFrame(frame) }
    const seen = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) id = requestAnimationFrame(frame) })
    seen.observe(document.body)
    return () => { seen.disconnect(); cancelAnimationFrame(id) }
  }, [])
  return createElement('p', null, 'loop')
}
export const scenes = [{ id: 'loop', bg: '#ffffff', dur: 3, Component: Loop }]
`)
  writeFileSync(join(dir, 'count.mjs'), `
import { openFilm } from './scripts/film.mjs'
const film = await openFilm({ fps: 60 })
const { page } = await film.newPage()
const seen = await page.evaluate(async () => { const { player } = window.__gertie; await player.open(0); await player.at(2); return window.seen })
console.log('SEEN' + JSON.stringify(seen))
await film.close()
process.exit(0)
`)
  const output = await new Promise((resolve) => {
    const run = spawn(process.execPath, ['count.mjs'], { cwd: dir, timeout: 120000 })
    let text = ''
    run.stdout.on('data', (d) => { text += d })
    run.stderr.on('data', (d) => { text += d })
    run.on('close', () => resolve(text))
  })
  const seen = JSON.parse(output.match(/SEEN(.*)/)?.[1] ?? assert.fail(output))
  // Two seconds: 120 frames and the one the scene opens on, 50 turns of 40 ms.
  assert.ok(Math.abs(seen.frames - 121) <= 1, `${seen.frames} frames`)
  assert.ok(Math.abs(seen.turns - 50) <= 1, `${seen.turns} turns`)
})

test('a 3D scene loaded on demand is drawn on its first frame', async () => {
  const dir = project('late')
  writeFileSync(join(dir, 'src/scenes/index.js'), `
import { createElement, lazy } from 'react'
const load = () => import('./Solid')
export const scenes = [
  { id: 'before', bg: '#ffffff', dur: 1, cut: true, Component: () => createElement('p', null, 'before') },
  { id: 'solid', bg: '#ffffff', dur: 1, cut: true, preload: load, Component: lazy(load) },
]
`)
  writeFileSync(join(dir, 'src/scenes/Solid.jsx'), `
import { Space } from '../kits/three'
export default function Solid() {
  return <Space haze={0} shots={[{ t: 0, pos: [0, 0, 5] }]}><mesh><boxGeometry args={[2, 2, 2]} /><meshBasicMaterial color="#ff0000" /></mesh></Space>
}
`)
  const run = await record(dir, '--scene', 'solid', '--silent')
  assert.equal(run.code, 0, run.output)
  assert.deepEqual(readPng(readFileSync(frames(run)[0])).rgb(960, 540).map((v) => v > 128), [true, false, false])
})

test('a cover is drawn at twice the size, without what is marked to be left out', async () => {
  const dir = project('cover')
  writeFileSync(join(dir, 'src/scenes/index.js'), `
import { createElement } from 'react'
const box = (color, left, more) => createElement('div', { style: { position: 'absolute', left, top: 0, width: 200, height: 200, background: color }, ...more })
const Still = () => createElement('div', null, box('#ff0000', 0), box('#0000ff', 400, { 'data-cover-hide': true }))
export const scenes = [{ id: 'still', bg: '#ffffff', dur: 3, cut: true, Component: Still }]
`)
  const run = (...args) => new Promise((resolve) => {
    const child = spawn(process.execPath, ['scripts/cover.mjs', ...args], { cwd: dir, timeout: 120000 })
    let output = ''
    child.stdout.on('data', (d) => { output += d })
    child.stderr.on('data', (d) => { output += d })
    child.on('close', (code) => resolve({ code, output }))
  })
  const { code, output } = await run('still', '2')
  assert.equal(code, 0, output)
  const png = readPng(readFileSync(join(dir, 'cover.png')))
  assert.deepEqual([png.width, png.height], [3840, 2160])
  assert.deepEqual(png.rgb(300, 300), [255, 0, 0])
  assert.deepEqual(png.rgb(1000, 300), [255, 255, 255])
  const wrong = await run('nope')
  assert.equal(wrong.code, 1)
  assert.match(wrong.output, /No scene "nope"\. Scenes: still/)
})

test('a scene off the theme, off the clock or animating layout fails lint', async () => {
  const { ESLint } = await import(new URL('../template/node_modules/eslint/lib/api.js', import.meta.url))
  const eslint = new (ESLint ?? (await import(new URL('../template/node_modules/eslint/lib/api.js', import.meta.url))).default.ESLint)({ cwd: TEMPLATE })
  const bad = `import { motion } from 'framer-motion'
export default function Bad() {
  setTimeout(() => {}, 5)
  return <motion.div animate={{ width: 5, x: 5 }} transition={{ ease: [0.1, 0, 1, 1] }} style={{ color: '#ff0000' }} />
}`
  const [result] = await eslint.lintText(bad, { filePath: join(TEMPLATE, 'src/scenes/Bad.jsx') })
  assert.deepEqual(result.messages.map((m) => m.ruleId).filter((id) => id?.startsWith('gertie/')).sort(), ['gertie/clock', 'gertie/smooth', 'gertie/theme', 'gertie/theme'])
})

test('a wrong option is refused with a reason', async () => {
  const [scene, option] = await Promise.all([record(one.dir, '--scene', 'nope'), record(part.dir, '--wat')])
  assert.equal(scene.code, 1)
  assert.match(scene.output, /No scene "nope"\. Scenes: title/)
  assert.equal(option.code, 1)
  assert.match(option.output, /--wat/)
})
