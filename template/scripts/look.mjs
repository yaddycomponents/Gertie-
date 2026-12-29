// Stills at any seconds of the whole film, on one sheet.
//
//   npm run look -- 1,2.5,40                    → out/look.jpg
//   npm run look -- 1,2.5,40 --out before.jpg --columns 2
//
// Times are film seconds, the ones a video player shows. For the seconds of one scene, or
// the layout and taste report, use npm run shots.

import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { parseArgs } from 'node:util'
import ffmpeg from 'ffmpeg-static'
import { openFilm } from './film.mjs'

const fail = (message) => { console.error(`✗ ${message}`); process.exit(1) }
let given
try {
  given = parseArgs({ allowPositionals: true, options: { out: { type: 'string', default: join('out', 'look.jpg') }, columns: { type: 'string', default: '3' } } })
} catch (error) { fail(error.message) }
const { values: { out, columns: asked }, positionals: [list] } = given
if (!list) fail('Give the seconds: npm run look -- 1,2.5,40')
const times = list.split(',').map((t) => (t.trim() === '' ? NaN : Number(t)))
if (times.some((t) => !(t >= 0))) fail('Give the seconds as numbers with commas and no spaces: npm run look -- 1,2.5,40')
if (!(Number.isInteger(Number(asked)) && Number(asked) > 0)) fail(`--columns needs a whole number, not "${asked}"`)
if (!/\.(?:jpe?g|png)$/i.test(out)) fail(`--out ends in .jpg or .png, not "${out}"`)

const deck = await openFilm()
const errors = new Set()
const dir = mkdtempSync(join(tmpdir(), 'gertie-look-'))
let problem
try {
  const first = await deck.newPage()
  const { frame, fps, total, starts } = first.film
  const late = times.find((t) => t >= total)
  if (late !== undefined) problem = `the film is ${total.toFixed(1)} s long, so it has no second ${late}`
  else {
    // In order, so a browser can go on from one still to the next in the same scene.
    const jobs = times.map((t, n) => ({ n, k: Math.round(t * fps) })).sort((a, b) => a.k - b.k)
    const work = async (view) => {
      let open = -1
      for (let job = jobs.shift(); job; job = jobs.shift()) {
        const scene = starts.findLastIndex((s) => Math.ceil(s.t * fps - 1e-4) <= job.k)
        if (scene !== open) await view.page.evaluate((n) => window.__gertie.player.open(n), scene)
        open = scene
        await view.page.evaluate((k) => window.__gertie.player.to(k), job.k)
        writeFileSync(join(dir, `${String(job.n).padStart(4, '0')}.png`), await view.page.screenshot())
      }
      view.errors.forEach((e) => errors.add(e))
    }
    await Promise.all(Array.from({ length: Math.min(4, jobs.length) }, async (_, n) => work(n ? await deck.newPage() : first)))
    const columns = Math.min(Number(asked), times.length)
    const width = Math.min(frame.width, Math.floor(1920 / columns / 2) * 2)
    mkdirSync(dirname(out), { recursive: true })
    const sheet = spawnSync(ffmpeg, ['-v', 'error', '-y', '-i', join(dir, '%04d.png'), '-vf', `scale=${width}:-2:flags=lanczos,tile=${columns}x${Math.ceil(times.length / columns)}:padding=6:color=white`, '-frames:v', '1', '-q:v', '3', out], { stdio: 'inherit' })
    if (sheet.status !== 0) problem = 'ffmpeg could not make the sheet'
  }
} finally {
  await deck.close()
  rmSync(dir, { recursive: true, force: true })
}
if (problem) fail(problem)
console.log(`✓ ${out} — ${times.join(' s, ')} s`)
if (errors.size) console.log(`! the page reported errors:\n  ${[...errors].slice(0, 3).join('\n  ')}`)
process.exit(0)
