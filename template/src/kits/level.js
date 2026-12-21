// A level is a hero's path written as a script, and everything else hangs off its times.
//
//   const L = level({ x: 140 }).wait(0.5).run(900).jump(900, 170, { mark: 'bump', cue: 'bump' }).done()
//   L.at(t)        → { x, y, pose, u }   where the hero is at second t
//   L.marks.bump   → the second the jump peaked: give it to the block it hit
//   L.cues         → sound cues for the scene entry
//   L.total        → the length of the level in seconds
//
// Because the whole level is a function of t, any second can be drawn again exactly.

export function level({ x = 0, speed = 700 } = {}) {
  const segs = []
  const cues = []
  const marks = {}
  let T = 0
  let X = x

  const api = {
    // Stand still for d seconds.
    wait(d) {
      segs.push({ a: T, b: T + d, x0: X, x1: X, pose: 'idle' })
      T += d
      return api
    },
    // Run to world position `to` at `v` pixels a second.
    run(to, v = speed) {
      const d = Math.abs(to - X) / v
      if (d > 0) segs.push({ a: T, b: T + d, x0: X, x1: to, pose: 'run' })
      T += d
      X = to
      return api
    },
    // Jump to `to`, peaking `height` above the ground. `mark` and `cue` land on the peak.
    jump(to, height, { d = 0.6, mark, cue } = {}) {
      segs.push({ a: T, b: T + d, x0: X, x1: to, h: height, pose: 'jump' })
      if (mark) marks[mark] = T + d / 2
      if (cue) cues.push({ at: T + d / 2, name: cue })
      T += d
      X = to
      return api
    },
    // Name this moment (plus dt), to hang other things on it.
    mark(name, dt = 0) {
      marks[name] = T + dt
      return api
    },
    // Play a sound at this moment (plus dt).
    cue(name, dt = 0, gain) {
      cues.push({ at: T + dt, name, gain })
      return api
    },
    done() {
      const total = T
      const at = (t) => {
        const s = segs.find((g) => t < g.b) ?? segs[segs.length - 1]
        const u = Math.max(0, Math.min(1, (t - s.a) / (s.b - s.a)))
        return {
          x: s.x0 + (s.x1 - s.x0) * u,
          y: s.h ? s.h * 4 * u * (1 - u) : 0,
          pose: t >= total ? 'idle' : s.pose,
          u,
        }
      }
      return { at, marks, cues, total }
    },
  }
  return api
}

// A camera that keeps the hero a third of the way across the screen.
export const follow = (x, view, length, lead = 0.3) => Math.max(0, Math.min(length - view, x - view * lead))
