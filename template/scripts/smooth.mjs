// Will the film play live without stuttering? Every frame has 1/60 s; this finds the ones
// whose script, style and layout alone would miss it on a slower computer.
//
//   npm run smooth              every scene
//   npm run smooth -- world     one scene, by id or index
//
//   SLOW=4   how many times slower than this computer to assume
//
// Frames are stepped and timed one by one, twice, and the quicker time counts, so other
// programs running do not fail a scene. Painting is not included: a huge blur or a heavy
// 3D scene can pass here and still stutter, so watch the live deck once as well. The
// exported film never stutters, whatever this says.

import { openFilm } from './film.mjs'

const BUDGET = 1000 / 60
const SLOW = Number(process.env.SLOW || 4)
// The frame that builds a scene falls on the cut, where one long frame is not seen.
const BUILD = 100
const only = process.argv[2]

const deck = await openFilm({ fps: 60 })
const { page, film } = await deck.newPage()
const list = [...film.ids.keys()].filter((n) => only === undefined || film.ids[n] === only || String(n) === only)
if (!list.length) {
  console.error(`✗ No scene "${only}". Scenes: ${film.ids.join(', ')}`)
  await deck.close()
  process.exit(1)
}

let failed = 0
for (const n of list) {
  const runs = []
  for (let k = 0; k < 2; k += 1) runs.push(await page.evaluate((i) => window.__gertie.player.cost(i), n))
  const [build, ...frames] = runs[0].map((ms, k) => Math.min(ms, runs[1][k] ?? ms) * SLOW)
  const late = frames.map((ms, k) => ({ ms, at: (k + 1) / 60 })).filter((f) => f.ms > BUDGET)
  const worst = frames.reduce((a, b) => Math.max(a, b), 0)
  const notes = []
  if (late.length) notes.push(`${late.length} of ${frames.length} frames over ${BUDGET.toFixed(1)} ms, first at ${late.slice(0, 4).map((f) => `${f.at.toFixed(2)} s (${f.ms.toFixed(0)} ms)`).join(', ')}`)
  if (build > BUILD) notes.push(`takes ${build.toFixed(0)} ms to appear: mount less at once`)
  if (notes.length) failed += 1
  console.log(`${notes.length ? '✗' : '✓'} ${film.ids[n].padEnd(16)} worst frame ${worst.toFixed(1).padStart(5)} ms · appears in ${build.toFixed(0).padStart(3)} ms${notes.length ? `  — ${notes.join('; ')}` : ''}`)
}
await deck.close()
console.log(failed ? `\n${failed} scene(s) would stutter on a computer ${SLOW}× slower than this one.` : `\nEvery frame fits 1/60 s, even on a computer ${SLOW}× slower than this one.`)
process.exit(failed ? 1 : 0)
