// Steps the film frame by frame, for the recorder and the screenshot tool (?render).
//
// The clock holds the film's own time, so frame 300 is computed from the same numbers
// whichever scene playback began on. That is what lets several browsers share a film.

import { advance, commit, jump, paint, settle, takeWork } from './virtual-time'

const BASE = 100000 // film second 0 on the virtual clock, clear of zero
const EPS = 1e-4 // of a frame

// `mount(index, autoplay)` shows a scene from its beginning.
export function createPlayer({ fps, starts, preload, mount }) {
  let frame = 0
  const at = (t) => BASE + t * 1000
  const firstFrame = (t) => Math.ceil(t * fps - EPS)

  const begin = async (index, autoplay) => {
    jump(at(starts[index].t))
    mount(index, autoplay)
    // React removes the old scene, and its timers, before the clock is allowed to run:
    // after a jump forward those timers are all overdue.
    await commit()
    await advance(at(starts[index].t))
    frame = firstFrame(starts[index].t) - 1
  }
  const to = async (n) => { while (frame < n) { frame += 1; await advance(at(frame / fps)) } }

  return {
    // Fonts and on-demand scenes, before the first frame.
    async ready() {
      await Promise.all([...preload(), document.fonts.ready])
      await paint()
      await settle()
    },
    // The film as it plays, at frame n. Start with cue(scene): it runs in from the scene
    // before, so a wipe or a background fade is already under way.
    async cue(index) { await begin(Math.max(0, index - 1), true) },
    to,
    // One scene on its own, held past its length, at `seconds` since it appeared. Give
    // later seconds of the same scene in order.
    async open(index) { await begin(index, false); this.scene = index },
    // What each frame of a scene costs to compute, in milliseconds. The first is the scene
    // being built.
    async cost(index) {
      takeWork()
      await begin(index, false)
      const spent = [takeWork()]
      const last = firstFrame(starts[index].t + starts[index].len)
      for (let n = frame + 1; n < last; n += 1) { await to(n); spent.push(takeWork()) }
      return spent
    },
    async at(seconds) { await to(Math.round((starts[this.scene].t + seconds) * fps)) },
  }
}
