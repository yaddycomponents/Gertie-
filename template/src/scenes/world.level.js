import { level } from '../kits/level'

// The demo level, as a script. Positions are world pixels; the hero is 200 wide with its
// head near x + 150, so "run to thing - 150" puts the head on the thing.
export const VIEW = 1500
export const LENGTH = 5200
export const COINS = [620, 780, 940, 2180, 2340, 2500, 2660]
export const BLOCKS = [
  { x: 1500, y: 280, label: 'Page load', value: '−66%' },
  { x: 3000, y: 280, label: 'Bundle size', value: '−75%' },
]
export const FLAG = 4300

// At a block: run under it, jump (the mark and the 'bump' cue land on the top of the
// jump, when the head meets the block), play 'reveal' just after the hit (a cue's second
// argument is an offset in seconds from "now" in the script, which is the landing), then
// stand for a beat so the card can be read.
const script = level({ x: 140, speed: 760 }).wait(0.5)
const visit = (stops) => stops.forEach((stop) => {
  if (typeof stop === 'number') script.run(stop - 150).cue('coin', 0, 0.6).mark(`coin${COINS.indexOf(stop)}`)
  else {
    const n = BLOCKS.indexOf(stop)
    script.run(stop.x + 60 - 150).jump(stop.x + 60 - 150, stop.y - 160, { mark: `bump${n}`, cue: 'bump' }).cue('reveal', -0.22, 0.7).wait(1.15)
  }
})
visit([...COINS.slice(0, 3), BLOCKS[0], ...COINS.slice(3), BLOCKS[1]])
script.run(FLAG - 170).mark('flag').cue('win').wait(2.3)

export const L = script.done()
// The scene lasts as long as the script, plus a moment so the last frame is not cut.
export const worldDur = Math.ceil((L.total + 0.3) * 10) / 10
