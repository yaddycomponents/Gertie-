// The flash check finds a part of the picture that blinks out, and leaves movement alone.

import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import ffmpeg from '../template/node_modules/ffmpeg-static/index.js'

const SCRIPT = fileURLToPath(new URL('../template/scripts/flash.mjs', import.meta.url))
const dir = mkdtempSync(join(tmpdir(), 'gertie-flash-'))
after(() => rmSync(dir, { recursive: true, force: true }))

// Two seconds at 60 fps: a dark card on pink paper, and whatever `filter` does to it.
function check(name, filter) {
  const made = spawnSync(ffmpeg, ['-nostdin', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'color=c=0xf9e8ee:s=640x360:r=60:d=2', '-f', 'lavfi', '-i', 'color=c=0x305040:s=240x160:r=60:d=2', '-filter_complex', filter, '-pix_fmt', 'yuv420p', join(dir, `${name}.mp4`)])
  assert.equal(made.status, 0, made.stderr.toString())
  const run = spawnSync(process.execPath, [SCRIPT, `${name}.mp4`], { cwd: dir })
  return { code: run.status, output: run.stdout.toString() + run.stderr.toString() }
}

test('a card that is gone for one frame is found, with its second and its pictures', () => {
  const { code, output } = check('one', "[0][1]overlay=200:100:enable='not(eq(n,60))'")
  assert.equal(code, 1, output)
  assert.match(output, /✗ 0:01\.00 {2}1 frame, 1\d% of the picture/)
  assert.ok(existsSync(join(dir, 'out/flash/01.jpg')))
})

test('a card that keeps blinking is one report', () => {
  const { code, output } = check('many', "[0][1]overlay=200:100:enable='not(between(n,60,80)*mod(n,2))'")
  assert.equal(code, 1, output)
  assert.match(output, /10 times until/)
  assert.match(output, /\n1 flash to look at/)
})

test('a growing card that blinks is found', () => {
  const { code, output } = check('grow', "[1]scale=w='240+n':h='160+n*2/3':eval=frame[c];[0][c]overlay=200:60:enable='not(eq(n,60))'")
  assert.equal(code, 1, output)
  assert.match(output, /✗ 0:01\.00/)
})

test('a moving card, a passing striped one and a cut are not flashes', () => {
  for (const [name, filter] of [
    ['move', "[0][1]overlay=x='-240+n*10':y=100"],
    ['stripes', "[1]drawgrid=w=640:h=32:t=16:c=0xf9e8ee[c];[0][c]overlay=x=200:y='360-n*14'"],
    ['cut', "[0][1]overlay=200:100:enable='gte(n,60)'"],
    ['subtitle', "[1]scale=200:24[c];[0][c]overlay=220:300:enable='not(between(n,60,62))'"],
    ['still', '[0][1]overlay=200:100'],
  ]) {
    const { code, output } = check(name, filter)
    assert.equal(code, 0, `${name}: ${output}`)
    assert.match(output, /✓ 120 frames/)
  }
})

test('a missing recording is refused with a reason', () => {
  const run = spawnSync(process.execPath, [SCRIPT], { cwd: dir })
  assert.equal(run.status, 1)
  assert.match(run.stderr.toString(), /no deck\.mp4.*npm run record/)
})
