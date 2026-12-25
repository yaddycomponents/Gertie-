// A still of the film for its cover or thumbnail, drawn afresh at twice the film's size, so
// it is sharper than a frame of the video.
//
//   npm run cover                      the first scene, just before its time runs out
//   npm run cover -- payoff            another scene, by id or index
//   npm run cover -- title 3.5         at that second of it
//   npm run cover -- title --out thumb.jpg --scale 1
//
// Whatever is marked data-cover-hide (a subtitle, a frame, a counter) is left out.

import { writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { openFilm } from './film.mjs'

const fail = (message) => { console.error(`✗ ${message}`); process.exit(1) }
let given
try {
  given = parseArgs({ allowPositionals: true, options: { out: { type: 'string', default: 'cover.png' }, scale: { type: 'string', default: '2' } } })
} catch (error) { fail(error.message) }
const { values: { out, scale }, positionals: [name = '0', second] } = given
if (!(Number(scale) > 0 && Number(scale) <= 4)) fail(`--scale needs a number up to 4, not "${scale}"`)
if (second !== undefined && !(Number(second) >= 0)) fail(`give the second as a number, not "${second}"`)
const type = { png: 'png', jpg: 'jpeg', jpeg: 'jpeg' }[out.split('.').pop().toLowerCase()]
if (!type) fail(`--out ends in .png or .jpg, not "${out}"`)

const deck = await openFilm()
let problem
try {
  const { page, film, errors } = await deck.newPage(Number(scale))
  const scene = film.ids.includes(name) ? film.ids.indexOf(name) : Number(name)
  if (film.ids[scene] === undefined) problem = `No scene "${name}". Scenes: ${film.ids.join(', ')}`
  else if (Number(second) > film.starts[scene].len) problem = `"${film.ids[scene]}" ends at ${film.starts[scene].len} s`
  else {
    const at = second === undefined ? Math.max(0.5, film.starts[scene].len - 0.3) : Number(second)
    await page.evaluate((n) => window.__gertie.player.open(n), scene)
    await page.evaluate((t) => window.__gertie.player.at(t), at)
    await page.addStyleTag({ content: '[data-cover-hide] { visibility: hidden !important }' })
    const picture = await page.screenshot({ type, ...(type === 'jpeg' && { quality: 92 }) })
    writeFileSync(out, picture)
    const [w, h] = [film.frame.width, film.frame.height].map((side) => Math.round(side * scale))
    console.log(`✓ ${out} — ${w}×${h}, ${(picture.length / 1e6).toFixed(1)} MB, "${film.ids[scene]}" at ${at.toFixed(1)} s`)
    if (errors.length) console.log(`! the page reported errors:\n  ${errors.slice(0, 3).join('\n  ')}`)
  }
} finally {
  await deck.close()
}
if (problem) fail(problem)
process.exit(0)
