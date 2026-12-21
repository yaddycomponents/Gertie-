// The scene clock: seconds since the current scene appeared.
//
// Scenes built from Framer Motion presets run on their own. Anything drawn as a
// function of time — a game level, a 3D camera move, typed text — reads this clock,
// so one number decides the whole frame and the frame can be reproduced exactly.

import { useEffect, useState } from 'react'

let origin = performance.now()
let frozen = null

export const sceneTime = () => frozen ?? (performance.now() - origin) / 1000
export const resetClock = () => { origin = performance.now(); window.__gertieClock = false }
// ?t=3.2 freezes every clock-driven scene at that moment.
export const freezeClock = (t) => { frozen = t }

// Re-renders the calling component every frame with the scene time.
export function useTime() {
  const [t, setT] = useState(sceneTime)
  useEffect(() => {
    // Tells the screenshot tool this scene moves on the clock, so it shoots a filmstrip.
    window.__gertieClock = true
    let raf = requestAnimationFrame(function tick() {
      setT(sceneTime())
      raf = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(raf)
  }, [])
  return t
}

export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v))
export const lerp = (a, b, p) => a + (b - a) * p
// 0 → 1 as t goes from a to b.
export const span = (t, a, b) => clamp((t - a) / (b - a))

export const easing = {
  linear: (p) => p,
  out: (p) => 1 - (1 - p) ** 3,
  inOut: (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2),
  back: (p) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2,
}

// Keyframes: track(t, [[0, 0], [1.2, 100], [3, 40]]) → the value at t.
// Values are numbers or equal-length arrays. Holds the first and last value outside the range.
export function track(t, keys, ease = easing.inOut) {
  if (t <= keys[0][0]) return keys[0][1]
  const last = keys[keys.length - 1]
  if (t >= last[0]) return last[1]
  const i = keys.findIndex(([k]) => k > t)
  const [t0, a] = keys[i - 1]
  const [t1, b] = keys[i]
  const p = ease(span(t, t0, t1))
  return Array.isArray(a) ? a.map((v, n) => lerp(v, b[n], p)) : lerp(a, b, p)
}

// A repeatable pseudo-random number in 0..1 for index n, so every render matches.
export const seeded = (n, salt = 1) => {
  const x = Math.sin(n * 127.1 + salt * 311.7) * 43758.5453
  return x - Math.floor(x)
}
