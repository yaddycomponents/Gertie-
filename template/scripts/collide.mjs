// Do cards that move together cover each other on the way? Stills miss it: a collision
// lasts a few frames, between the moments anyone thinks to look at.
//
//   npm run collide             every scene
//   npm run collide -- grid     one scene, by id or index
//
// Mark each card of a set with the same name, <div data-group="stories">, and every pair in
// a set is compared on every frame, turned and tilted cards included. Cards in different
// sets may pass over each other. Leave the mark off while one is meant to sit behind another.

import { openFilm } from './film.mjs'

// Touching corners are not seen; this many pixels are.
const DEEP = 12
const only = process.argv[2]

// Runs in the page. Returns each pair that met: when, for how long and how deep.
const scan = async ([index, seconds, DEEP]) => {
  const { player } = window.__gertie
  await player.open(index)
  const frame = document.querySelector('[data-frame]').getBoundingClientRect()

  const seen = (el) => {
    let o = 1
    for (let p = el; p && !p.hasAttribute('data-frame'); p = p.parentElement) o *= Number(getComputedStyle(p).opacity)
    return o > 0.1 && getComputedStyle(el).visibility !== 'hidden'
  }
  // Four empty points pinned to the corners say where any transform has put them.
  const corners = (el) => {
    const pins = [['0', '0'], ['100%', '0'], ['100%', '100%'], ['0', '100%']].map(([left, top]) => {
      const pin = document.createElement('i')
      pin.style.cssText = `position:absolute;left:${left};top:${top};width:0;height:0`
      return el.appendChild(pin)
    })
    const points = pins.map((pin) => { const r = pin.getBoundingClientRect(); return [r.left, r.top] })
    pins.forEach((pin) => pin.remove())
    return points
  }
  // How far one shape would have to move to clear the other; 0 when a line fits between them.
  const depth = (a, b) => {
    let least = Infinity
    for (const shape of [a, b]) {
      for (let k = 0; k < 4; k += 1) {
        const [p, q] = [shape[k], shape[(k + 1) % 4]]
        const long = Math.hypot(q[0] - p[0], q[1] - p[1])
        if (!long) return 0
        const [x, y] = [(p[1] - q[1]) / long, (q[0] - p[0]) / long]
        const along = (s) => s.map(([u, v]) => u * x + v * y)
        const [m, n] = [along(a), along(b)]
        least = Math.min(least, Math.max(...m) - Math.min(...n), Math.max(...n) - Math.min(...m))
        if (least <= 0) return 0
      }
    }
    return least
  }

  const names = new Map()
  const label = (el) => {
    if (!names.has(el)) names.set(el, el.dataset.name || el.textContent.trim().replace(/\s+/g, ' ').slice(0, 24) || `card ${[...el.parentElement.children].indexOf(el) + 1}`)
    return names.get(el)
  }
  const met = []
  const open = new Map()
  let marked = 0
  for (let f = 1; f < seconds * 60; f += 1) {
    const t = f / 60
    await player.at(t)
    const sets = Map.groupBy([...document.querySelectorAll('[data-frame] [data-group]')].filter(seen), (el) => el.dataset.group)
    for (const [set, cards] of sets) {
      marked = Math.max(marked, cards.length)
      const shapes = cards.map(corners)
      const inside = shapes.map((s) => s.some(([x, y]) => x > frame.left && x < frame.right && y > frame.top && y < frame.bottom))
      for (let i = 0; i < cards.length; i += 1) {
        for (let j = i + 1; j < cards.length; j += 1) {
          if (!inside[i] && !inside[j]) continue
          const d = depth(shapes[i], shapes[j])
          if (d <= DEEP) continue
          const key = `${set}|${label(cards[i])}|${label(cards[j])}`
          let hit = open.get(key)
          if (!hit || t - hit.to > 0.1) { hit = { set, a: label(cards[i]), b: label(cards[j]), from: t, deep: 0 }; open.set(key, hit); met.push(hit) }
          hit.to = t
          hit.deep = Math.max(hit.deep, d)
        }
      }
    }
  }
  return { met, marked }
}

const deck = await openFilm({ fps: 60 })
const { page, film } = await deck.newPage()
const list = [...film.ids.keys()].filter((n) => only === undefined || film.ids[n] === only || String(n) === only)
if (!list.length) {
  console.error(`✗ No scene "${only}". Scenes: ${film.ids.join(', ')}`)
  await deck.close()
  process.exit(1)
}

let hits = 0
let compared = 0
for (const n of list) {
  const { met, marked } = await page.evaluate(scan, [n, film.starts[n].len, DEEP])
  if (marked < 2) continue
  compared += 1
  hits += met.length
  console.log(`${met.length ? '✗' : '✓'} ${film.ids[n]}`)
  for (const m of met) console.log(`    ${m.from.toFixed(2)}–${m.to.toFixed(2)} s  "${m.a}" and "${m.b}" (${m.set}) overlap by ${m.deep.toFixed(0)} px`)
}
await deck.close()
if (!compared) console.log('Nothing to compare: no scene has two cards marked data-group="<set>".')
else console.log(hits ? `\n${hits} collision(s) to fix.` : '\nNo two cards of a set cover each other in any frame.')
process.exit(hits ? 1 : 0)
