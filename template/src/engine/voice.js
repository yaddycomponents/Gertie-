// Your own recording as the film's clock. `npm run voice -- <file>` writes src/voice.json.
//
// Every time is written in the recording's own seconds, as an audio player shows them.
// Breaths added to the recording move what follows by themselves.

import voice from '../voice.json'

const breaths = voice?.breaths ?? []
const added = (list) => list.reduce((sum, b) => sum + b.for, 0)

// The film second at which second `t` of the recording is heard.
export const heard = (t) => t + added(breaths.filter((b) => b.at <= t))
// The same for something that ends at `t`: a breath that starts there comes after it.
export const heardUntil = (t) => t + added(breaths.filter((b) => b.at < t))

// Gives each scene its length from the recording: { id, at: 7.9, … } starts at second 7.9
// and lasts until the next one starts. The last scene with an `at` ends with the recording;
// scenes after it have no `at` and keep their own `dur`.
export function withVoice(scenes) {
  if (!voice) throw new Error('withVoice() needs a recording: npm run voice -- <file>')
  const spoken = scenes.findLastIndex((s) => s.at !== undefined) + 1
  const starts = scenes.slice(0, spoken).map((s, n) => {
    if (s.at === undefined) throw new Error(`Scene "${s.id}" needs \`at\`, the second of the recording it starts on.`)
    return n ? heard(s.at) : 0
  })
  return scenes.map((s, n) => {
    if (n >= spoken) return s
    const dur = (starts[n + 1] ?? voice.length) - starts[n]
    if (!(dur > 0)) throw new Error(`Scene "${s.id}" starts at ${s.at} s, which leaves it no time before the next scene or the end of the recording.`)
    return { ...s, dur }
  })
}
