// A film on your own recording: its length, its breaths and its subtitles.

import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readPng } from '../template/scripts/pixels.mjs'

const TEMPLATE = fileURLToPath(new URL('../template', import.meta.url))
const ffmpeg = createRequire(join(TEMPLATE, 'package.json'))('ffmpeg-static')
const dir = mkdtempSync(join(tmpdir(), 'gertie-voice-'))
after(() => rmSync(dir, { recursive: true, force: true }))

const run = (...args) => new Promise((resolve) => {
  const child = spawn(process.execPath, args, { cwd: dir, env: { ...process.env, KEEP_FRAMES: '1' }, timeout: 120000 })
  let output = ''
  child.stdout.on('data', (d) => { output += d })
  child.stderr.on('data', (d) => { output += d })
  child.on('close', (code) => resolve({ code, output }))
})
const voiceFile = () => JSON.parse(readFileSync(join(dir, 'src/voice.json'), 'utf8'))
const near = (a, b, give, what) => assert.ok(Math.abs(a - b) <= give, `${what}: ${a}, expected ${b}`)

// How loud each hundredth of a second is.
function levels(file) {
  const { stdout } = spawnSync(ffmpeg, ['-v', 'error', '-i', join(dir, file), '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], { maxBuffer: 1e8 })
  const x = new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + stdout.length))
  return Array.from({ length: Math.floor(x.length / 80) }, (_, n) => Math.sqrt(x.subarray(n * 80, n * 80 + 80).reduce((sum, v) => sum + v * v, 0) / 80))
}

// Two "words", at 0.2–1 s and 1.6–2.6 s of three seconds, in a room that hums a little.
const words = "if(between(t,0.2,1)+between(t,1.6,2.6),0.4*sin(2*PI*300*t),0)+0.004*(random(0)-0.5)"
before(async () => {
  const skip = new Set(['node_modules', 'dist', 'frames', 'out'])
  cpSync(TEMPLATE, dir, { recursive: true, filter: (src) => !skip.has(basename(src)) })
  symlinkSync(join(TEMPLATE, 'node_modules'), join(dir, 'node_modules'))
  const made = spawnSync(ffmpeg, ['-v', 'error', '-f', 'lavfi', '-i', `aevalsrc='${words}':s=48000:d=3`, join(dir, 'take.wav')])
  assert.equal(made.status, 0, String(made.stderr))
  writeFileSync(join(dir, 'src/scenes/index.js'), `
import { createElement } from 'react'
import { withVoice } from '../engine/voice'
const fill = (background) => () => createElement('div', { style: { position: 'absolute', inset: 0, background } })
export const scenes = [
  ...withVoice([
    { id: 'one', at: 0, bg: '#ffffff', cut: true, Component: fill('#ff0000') },
    { id: 'two', at: 1.5, bg: '#ffffff', cut: true, Component: fill('#0000ff') },
    { id: 'end', dur: 0.5, bg: '#ffffff', cut: true, Component: fill('#00ff00') },
  ]),
]
`)
  writeFileSync(join(dir, 'src/film.srt'), '\uFEFF1\r\n00:00:00,200 --> 00:00:01,000\r\n<i>First</i> words\r\n\r\n2\r\n00:00:01,600 --> 00:00:02,600\r\nSecond words\r\non two lines\r\n')
  const deck = join(dir, 'src/deck.js')
  writeFileSync(deck, `import srt from './film.srt?raw'\n${readFileSync(deck, 'utf8').replace('subtitles: null', 'subtitles: srt')}`)
})

test('a recording is read, and its pauses are found', async () => {
  const { code, output } = await run('scripts/voice.mjs', 'take.wav')
  assert.equal(code, 0, output)
  near(voiceFile().length, 3, 0.01, 'length')
  const [, from, to] = output.match(/(1\.\d+|0\.9\d)–(1\.\d+)/).map(Number)
  near(from, 1, 0.05, 'pause starts')
  near(to, 1.6, 0.05, 'pause ends')
})

test('a breath moves what follows and is filled with the room', async () => {
  const { code, output } = await run('scripts/voice.mjs', '--breath', '1.3:0.8')
  assert.equal(code, 0, output)
  assert.ok(!output.includes('!'), output)
  near(voiceFile().length, 3.8, 0.002, 'length')
  const loud = levels('public/audio/voice.wav')
  near(loud.findIndex((v, n) => n > 120 && v > 0.1) / 100, 2.4, 0.02, 'second word')
  assert.ok(Math.min(...loud.slice(110, 230)) > 0.0003, 'the breath is a hole')
  assert.ok(Math.max(...loud.slice(110, 230)) < 0.01, 'the breath is not quiet')
})

test('the film takes its length, its cuts and its subtitles from the recording', async () => {
  const { code, output } = await run('record.mjs', '--fps', '10', '--tail', '0', '--out', 'film.mp4')
  assert.equal(code, 0, output)
  const files = readdirSync(join(dir, 'frames')).sort()
  assert.equal(files.length, 43) // 3 s, a breath of 0.8 s and the closing 0.5 s
  const at = (t, x = 100, y = 100) => readPng(readFileSync(join(dir, 'frames', files[Math.round(t * 10)]))).rgb(x, y)
  assert.deepEqual([2.2, 2.3, 3.7, 3.8].map((t) => at(t)), [[255, 0, 0], [0, 0, 255], [0, 0, 255], [0, 255, 0]])
  const middle = (t) => at(t, 960, 1035)
  assert.notDeepEqual(middle(0.5), [255, 0, 0])
  assert.deepEqual(middle(1.5), [255, 0, 0])
  assert.notDeepEqual(middle(2.6), [0, 0, 255])
  near(levels('film.mp4').findIndex((v, n) => n > 120 && v > 0.1) / 100, 2.4, 0.04, 'second word in the film')
  assert.equal(readFileSync(join(dir, 'film.subtitles.srt'), 'utf8'), '1\n00:00:00,200 --> 00:00:01,000\nFirst words\n\n2\n00:00:02,400 --> 00:00:03,400\nSecond words\non two lines\n')
})

test('part of the film has its part of the voice, and subtitles can be left out', async () => {
  const { code, output } = await run('record.mjs', '--fps', '10', '--from', '2', '--to', '3', '--no-subtitles', '--out', 'part.mp4')
  assert.equal(code, 0, output)
  near(levels('part.mp4').findIndex((v) => v > 0.1) / 100, 0.4, 0.04, 'second word in the part')
  const files = readdirSync(join(dir, 'frames')).sort()
  assert.deepEqual(readPng(readFileSync(join(dir, 'frames', files[6]))).rgb(960, 1035), [0, 0, 255])
  assert.match(readFileSync(join(dir, 'part.subtitles.srt'), 'utf8'), /^1\n00:00:00,400 --> 00:00:01,000\nSecond/)
})

test('stills are taken at seconds of the film, in the order asked', async () => {
  const { code, output } = await run('scripts/look.mjs', '4,1.5', '--out', 'look.png', '--columns', '2')
  assert.equal(code, 0, output)
  const png = readPng(readFileSync(join(dir, 'look.png')))
  const [left, right] = [png.rgb(200, 200), png.rgb(1200, 200)]
  assert.ok(left[1] > 200 && left[0] < 50, String(left))
  assert.ok(right[0] > 200 && right[1] < 50, String(right))
  const wrong = await run('scripts/look.mjs', '1,99')
  assert.equal(wrong.code, 1)
  assert.match(wrong.output, /no second 99/)
})

test('mistakes are refused with a reason', async () => {
  const [breath, missing, hold] = await Promise.all([
    run('scripts/voice.mjs', '--breath', '9:1'),
    run('scripts/voice.mjs', 'nope.m4a'),
    run('record.mjs', '--hold', '1'),
  ])
  for (const [r, why] of [[breath, /inside the 3\.00 s recording/], [missing, /no recording at/], [hold, /away from your recording/]]) {
    assert.equal(r.code, 1, r.output)
    assert.match(r.output, why)
  }
  // A breath inside a word is allowed, with the nearest pause named.
  const { output } = await run('scripts/voice.mjs', '--breath', '2:0.5')
  assert.match(output, /cuts into speech; the nearest pause is/)
  assert.ok(existsSync(join(dir, 'voice/original.wav')))
})
