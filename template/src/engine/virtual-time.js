// Time that moves only when told to, for the recorder and the screenshot tool.
//
// installTime() replaces the browser's clock, timers and animation frames with ones that
// step() moves by hand. Everything a scene is made of (Framer Motion, the scene clock,
// three.js, CSS transitions, setTimeout) then agrees on one exact moment, however long the
// picture takes to draw. It must run before any of those libraries load, because they keep
// their own reference to requestAnimationFrame: see main.jsx.
//
// Framer Motion hands some animations to the browser's compositor, which cannot be
// stepped. Hiding Element.animate makes it compute them itself, from the clock above.

// The browser's own timer, for waits that are not part of the film.
export const wait = window.setTimeout.bind(window)
const realNow = performance.now.bind(performance)
const nextPaint = window.requestAnimationFrame.bind(window)

// A due time within a rounding error of the frame belongs to that frame.
const EPS = 1e-6
// How long one frame may wait for a picture, model or font before the film moves on.
const PATIENCE = 15000

let now = 0
let ids = 0
const timers = new Map()
const frames = new Map()
// Asked for from inside an animation frame: they belong to the next one.
const nextFrames = new Map()
let drawing = false
let loading = 0
let grew = false
let work = 0
const cssStarts = new WeakMap()
const videoStarts = new WeakMap()
const backgrounds = new Set()

let random = null
// Restarts Math.random from a known point, so a scene draws the same dice every time.
export const reseed = (n) => { if (random) random = (n + 1) * 0x9e3779b9 }

const track = (promise) => {
  loading += 1
  const done = () => { loading -= 1 }
  promise.then(done, done)
}

export function installTime() {
  now = performance.now()
  const epoch = Date.now() - now

  performance.now = () => now
  const RealDate = Date
  window.Date = class extends RealDate {
    constructor(...args) { super(...(args.length ? args : [epoch + now])) }
    static now() { return epoch + now }
  }

  random = 1
  Math.random = () => {
    random = (random + 0x6d2b79f5) | 0
    let x = Math.imul(random ^ (random >>> 15), 1 | random)
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }

  window.requestAnimationFrame = (run) => { ids += 1; (drawing ? nextFrames : frames).set(ids, run); return ids }
  window.cancelAnimationFrame = (id) => { frames.delete(id); nextFrames.delete(id) }
  const add = (run, ms, args, every) => {
    ids += 1
    const delay = Math.max(1, Number(ms) || 0)
    timers.set(ids, { run: () => run(...args), due: now + delay, every: every ? delay : 0 })
    return ids
  }
  window.setTimeout = (run, ms, ...args) => add(run, ms, args, false)
  window.setInterval = (run, ms, ...args) => add(run, ms, args, true)
  window.clearTimeout = window.clearInterval = (id) => { timers.delete(id) }

  delete Element.prototype.animate

  // Files a scene asks for: a frame is not finished until they have arrived.
  const realFetch = window.fetch.bind(window)
  window.fetch = (...args) => {
    const response = realFetch(...args)
    track(response.then((r) => r.clone().arrayBuffer()))
    return response
  }
  const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src')
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    ...src,
    set(value) {
      src.set.call(this, value)
      if (this.loading !== 'lazy') track(this.decode())
    },
  })

  new MutationObserver((changes) => {
    const added = changes.flatMap((c) => [...c.addedNodes]).filter((n) => n.nodeType === 1)
    if (added.length) grew = true
    // Until a stylesheet arrives, nobody knows which fonts it will ask for.
    for (const el of added) {
      if (el.matches('link[rel="stylesheet"]') && !el.sheet) track(new Promise((resolve) => { el.addEventListener('load', resolve); el.addEventListener('error', resolve) }))
    }
  }).observe(document.documentElement, { childList: true, subtree: true })
}

// Lets React finish: it renders and runs effects in tasks posted on message channels, so
// a few round trips on our own channel come back after its work is done.
const channel = new MessageChannel()
async function flush() {
  for (let n = 0; n < 6; n += 1) {
    await new Promise((resolve) => { channel.port1.onmessage = resolve; channel.port2.postMessage(0) })
  }
}

// Real paints, for what the browser itself reports: element sizes and font requests.
const paint = () => Promise.race([
  new Promise((resolve) => nextPaint(() => nextPaint(resolve))),
  new Promise((resolve) => wait(resolve, 1500)),
])

// The browser tells a page about sizes and visibility when it next paints, first come first
// served. Once our own late-made observers have heard, so has everyone in the scene.
const observed = () => Promise.race([
  Promise.all([window.ResizeObserver, window.IntersectionObserver].map((Observer) => new Promise((resolve) => {
    const observer = new Observer(() => { observer.disconnect(); resolve() })
    observer.observe(document.body)
  }))),
  new Promise((resolve) => wait(resolve, 1500)),
])

function callAll(list) {
  for (const run of list) {
    try { run(now) } catch (error) { console.error(error) }
  }
}

function loadBackgrounds() {
  for (const el of document.querySelectorAll('[data-frame] *')) {
    for (const [, url] of getComputedStyle(el).backgroundImage.matchAll(/url\("([^"]+)"\)/g)) {
      if (backgrounds.has(url)) continue
      backgrounds.add(url)
      new Image().src = url
    }
  }
}

function unfinished() {
  // A font is only asked for once text using it is laid out. Doing that here, rather than
  // leaving it to the screenshot, means a style change mid-scene waits for its typeface.
  document.body.getBoundingClientRect()
  return loading > 0 || document.fonts.status === 'loading' || [...document.fonts].some((f) => f.status === 'loading')
    || [...document.images].some((img) => !img.complete && img.loading !== 'lazy')
}

// Waits for files on their way. Returns whether there was anything to wait for.
async function settle() {
  if (!unfinished()) return false
  let quiet = 0
  for (let ms = 0; quiet < 3; ms += 10) {
    if (ms > PATIENCE) { console.error('A file was still loading after 15 s; the frame was taken without it.'); break }
    await new Promise((resolve) => wait(resolve, 10))
    quiet = unfinished() ? 0 : quiet + 1
  }
  return true
}

// CSS transitions and keyframes run on the browser's own time; hold each one and set it.
function setCss() {
  for (const a of document.getAnimations()) {
    if (!cssStarts.has(a)) { cssStarts.set(a, now); a.pause() }
    const at = now - cssStarts.get(a)
    if (at >= a.effect.getComputedTiming().endTime) a.finish()
    else a.currentTime = at
  }
}

async function setVideos() {
  await Promise.all([...document.querySelectorAll('video')].map(async (v) => {
    if (!videoStarts.has(v)) videoStarts.set(v, now)
    v.pause()
    if (!v.duration) await Promise.race([new Promise((r) => { v.onloadedmetadata = r }), new Promise((r) => wait(r, 5000))])
    if (!v.duration) return
    const at = (now - videoStarts.get(v)) / 1000
    const to = v.loop ? at % v.duration : Math.min(at, v.duration)
    if (Math.abs(v.currentTime - to) < 1e-4 && v.readyState >= 2) return
    const sought = new Promise((resolve) => { v.onseeked = resolve })
    v.currentTime = to
    await Promise.race([sought, new Promise((r) => wait(r, 2000))])
  }))
}

// Draws the moment `to`, in milliseconds: due timers, then animation frames, repeated
// while the scene is still adding elements or waiting for files.
// `draw` is a frame of the film; without it, only a timer going off between two frames.
async function step(to, draw) {
  now = to
  if (draw) {
    for (const [id, run] of nextFrames) frames.set(id, run)
    nextFrames.clear()
  }
  const began = realNow()
  const due = [...timers].filter(([, t]) => t.due <= to + EPS).sort((a, b) => a[1].due - b[1].due)
  for (const [id, t] of due) {
    if (!timers.has(id)) continue
    if (t.every) t.due += t.every
    else timers.delete(id)
    callAll([t.run])
  }
  await flush()
  if (!draw) {
    document.body.getBoundingClientRect()
    setCss()
    work += realNow() - began
    return
  }
  for (let pass = 0; pass < 6; pass += 1) {
    const queue = [...frames.values()]
    frames.clear()
    // A loop runs once a frame however many passes loading takes, or one that adds up time
    // would count the same moment twice.
    drawing = true
    callAll(queue)
    drawing = false
    await flush()
    // Laying out starts the CSS transitions this frame causes. They are held at once: any
    // wait below would let them run on in real time.
    document.body.getBoundingClientRect()
    if (pass === 0) work += realNow() - began
    setCss()
    const more = grew
    grew = false
    if (more) { loadBackgrounds(); await paint(); await observed(); await flush() }
    const waited = await settle()
    setCss()
    if (!waited && !more) break
    await flush()
  }
  await setVideos()
}

// Moves forward to `to`, stopping at each timer on the way so it fires at its own moment.
export async function advance(to) {
  for (;;) {
    const next = Math.min(...[...timers.values()].map((t) => t.due))
    if (next >= to - EPS) break
    await step(Math.max(next, now), false)
  }
  await step(to, true)
}

// Milliseconds of script, style and layout since last asked: what the frame cost to
// compute, without the painting.
export const takeWork = () => { const spent = work; work = 0; return spent }

// Sets the clock without playing what lies between.
export function jump(to) {
  now = to
  // A repeating timer picks up from here; it does not run through every turn it missed.
  for (const t of timers.values()) if (t.every) t.due = to + t.every
}
// Lets React put a new scene in place, counted as part of what the scene costs.
export async function commit() {
  const began = realNow()
  await flush()
  work += realNow() - began
}
export { settle, paint }
