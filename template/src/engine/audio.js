// Sound for the live deck. A scene lists cues as { at, name } (or { at, src });
// the recorder mixes the same cues into the exported video.

let ctx = null
const buffers = new Map()
let timers = []
let music = null
let voice = null

export const cueSrc = (cue) => cue.src ?? `/sfx/${cue.name}.wav`

// Browsers only allow sound after a click or key press.
export function unlockAudio() {
  if (!ctx) ctx = new AudioContext()
  if (ctx.state === 'suspended') ctx.resume()
}

async function load(src) {
  if (!buffers.has(src)) {
    buffers.set(src, fetch(src).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).catch(() => null))
  }
  return buffers.get(src)
}

async function play(cue) {
  if (!ctx || ctx.state !== 'running') return
  const buffer = await load(cueSrc(cue))
  if (!buffer) return
  const source = ctx.createBufferSource()
  const gain = ctx.createGain()
  source.buffer = buffer
  gain.gain.value = cue.gain ?? 1
  source.connect(gain).connect(ctx.destination)
  source.start()
}

export function stopCues() {
  timers.forEach(clearTimeout)
  timers = []
}

export function scheduleCues(cues = []) {
  stopCues()
  if (!ctx) return
  cues.forEach((cue) => load(cueSrc(cue)))
  timers = cues.map((cue) => setTimeout(() => play(cue), cue.at * 1000))
}

export function setMusic(track, on) {
  if (!track) return
  if (!music) {
    music = new Audio(track.src)
    music.loop = true
    music.volume = track.gain ?? 0.3
  }
  if (on && ctx) music.play().catch(() => {})
  else music.pause()
}

// Your own recording, kept with the picture. `at` is the film second, or null to stop.
export function setVoice(track, at) {
  if (!track) return
  voice ??= new Audio(track.src)
  if (at === null || at >= track.length || !ctx) return voice.pause()
  // Left alone while it is in step: moving it is heard as a click.
  if (Math.abs(voice.currentTime - at) > 0.12) voice.currentTime = at
  voice.play().catch(() => {})
}
