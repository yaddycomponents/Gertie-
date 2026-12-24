import { tokens, ease, dur, spring, weight as weights } from './theme'

const exitFast = { duration: 0.2, ease: ease.soft }

export const fadeUp = ({ delay = 0, y = 16, duration = dur.base } = {}) => ({
  initial: { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10, transition: exitFast },
  transition: { delay, duration, ease: ease.out },
})

export const fadeIn = ({ delay = 0, duration = dur.base } = {}) => ({
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0, transition: exitFast },
  transition: { delay, duration, ease: ease.out },
})

export const maskReveal = ({ delay = 0, duration = 0.85 } = {}) => ({
  initial: { y: '115%' },
  animate: { y: '0%' },
  exit: { y: '-115%', transition: { duration: 0.28, ease: ease.soft } },
  transition: { delay, duration, ease: ease.out },
})

export const drawIn = ({ delay = 0, duration = dur.draw } = {}) => ({
  initial: { pathLength: 0, opacity: 0 },
  animate: {
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { delay, duration, ease: ease.inOut }, opacity: { delay, duration: 0.25 } },
  },
})

export const popIn = ({ delay = 0, fromScale = 0.7 } = {}) => ({
  initial: { opacity: 0, scale: fromScale },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: fromScale, transition: exitFast },
  transition: { delay, ...spring.pop },
})

export const spinIn = ({ delay = 0, rotate = 45 } = {}) => ({
  initial: { scale: 0, rotate: 0, opacity: 0 },
  animate: { scale: 1, rotate, opacity: 1 },
  transition: { delay, duration: dur.fast, ease: ease.out },
})

export const growX = ({ delay = 0, duration = dur.slow } = {}) => ({
  initial: { scaleX: 0 },
  animate: { scaleX: 1 },
  transition: { delay, duration, ease: ease.out },
})

export const growY = ({ delay = 0, duration = dur.slow } = {}) => ({
  initial: { scaleY: 0 },
  animate: { scaleY: 1 },
  transition: { delay, duration, ease: ease.out },
})

export const growXFade = ({ delay = 0, duration = dur.base } = {}) => ({
  initial: { scaleX: 0, opacity: 0 },
  animate: { scaleX: 1, opacity: 1 },
  transition: { delay, duration, ease: ease.out },
})

export const flash = ({ delay = 0, good = true } = {}) => ({
  initial: { backgroundColor: tokens.flash.none },
  animate: { backgroundColor: [tokens.flash.none, good ? tokens.flash.good : tokens.flash.bad, tokens.flash.none] },
  transition: { delay, duration: 1.1, times: [0, 0.15, 1], ease: ease.out },
})

// ---------- Gertie's own way of moving: wind up, land, settle ----------
//
// One thing in a scene is its lead, and only the lead gets this treatment; the presets
// above bring in everything else quietly. `weight` is 'light', 'medium' or 'heavy'.
// `data-lead` lets `npm run shots` name a scene with more than one.

// Seconds from `delay` until a landing touches down: when to jolt its neighbours, cut a
// sound in or start what comes next.
export const contact = ({ delay = 0, weight = 'medium' } = {}) => delay + weights[weight].travel

// Drops in, gives a little on contact and comes to rest. What it loses in height it gains
// in width, so it keeps its volume. `lift` is how far it falls: keep it shorter than the
// clear space above, or it falls through what is there.
export const land = ({ delay = 0, weight = 'medium', lift = weights[weight].lift } = {}) => {
  const { travel, settle, give } = weights[weight]
  const total = travel + settle
  const tall = [1 + give / 2, 1 + give / 2, 1 - give, 1]
  return {
    'data-lead': 'land',
    initial: { opacity: 0, y: -lift, scaleY: tall[0], scaleX: 1 / tall[0], originY: 1 },
    animate: { opacity: [0, 1, 1, 1], y: [-lift, 0, 0, 0], scaleY: tall, scaleX: tall.map((v) => 1 / v) },
    transition: {
      delay,
      duration: total,
      times: [0, travel / total, (travel + settle * 0.3) / total, 1],
      ease: [ease.fall, ease.out, ease.inOut],
      opacity: { delay, duration: travel * 0.5, ease: 'linear', times: [0, 1, 1, 1] },
    },
  }
}

// Moves something already on screen by (x, y): a small lean the other way first, a little
// past the mark, then back to it.
export const windUp = ({ delay = 0, weight = 'medium', x = 0, y = 0 } = {}) => {
  const { wind, travel, settle, give } = weights[weight]
  const total = wind + travel + settle
  const path = (v) => [0, -v * 0.08, v * (1 + give), v]
  return {
    'data-lead': 'windUp',
    initial: { x: 0, y: 0 },
    animate: { x: path(x), y: path(y) },
    transition: { delay, duration: total, times: [0, wind / total, (wind + travel) / total, 1], ease: [ease.out, ease.inOut, ease.inOut] },
  }
}

// What a landing does to the thing beside or beneath it. Give it `contact(…)` as `delay`.
export const jolt = ({ delay = 0, weight = 'medium' } = {}) => {
  const push = weights[weight].lift * 0.14
  return {
    initial: { y: 0 },
    animate: { y: [0, push, -push * 0.35, 0] },
    transition: { delay, duration: weights[weight].settle, times: [0, 0.25, 0.6, 1], ease: ease.inOut },
  }
}

// Arrives along a curve rather than a straight line: sideways and vertical speed differ.
export const arcIn = ({ delay = 0, weight = 'light', x = -120, y = 60 } = {}) => {
  const { travel, settle } = weights[weight]
  const duration = travel + settle
  return {
    initial: { opacity: 0, x, y },
    animate: { opacity: 1, x: 0, y: 0 },
    transition: { delay, duration, x: { delay, duration, ease: ease.out }, y: { delay, duration, ease: ease.inOut }, opacity: { delay, duration: travel * 0.6, ease: ease.out } },
  }
}

// The delay of item i in a group whose members overlap: each starts before the last ends.
export const overlap = (i, { delay = 0, weight = 'light' } = {}) => delay + i * weights[weight].travel * 0.4

// No `exit`: under the frozen render clock, AnimatePresence exit-completion never
// fires (old scenes would freeze/pile up). Dropping exit removes the old scene
// instantly; the new scene's enter animation carries the transition.
export const sceneSwap = {
  initial: { opacity: 0, x: 60, scale: 0.99 },
  animate: { opacity: 1, x: 0, scale: 1, transition: { duration: 0.55, ease: ease.out } },
}
