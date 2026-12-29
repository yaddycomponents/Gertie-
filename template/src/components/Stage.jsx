import { Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { motion } from 'framer-motion'
import { tokens, ease, dur } from '../theme'
import { sceneSwap } from '../motion'
import { deck } from '../deck'
import { resetClock, sceneTime } from '../engine/clock'
import { FORMATS, StageSize } from '../engine/frame'
import { scheduleCues, stopCues, setMusic, setVoice, unlockAudio, cueSrc } from '../engine/audio'
import { createPlayer } from '../engine/player'
import { reseed } from '../engine/virtual-time'
import { GroundContext, groundFor } from '../engine/ground'
import { readSrt } from '../engine/subtitles'
import Subtitles from './Subtitles'

// How a scene arrives: 'fade' (the default soft swap), 'cut' (same as `cut: true`), or
// 'wipe' (a band of the new scene's ground sweeps across, the picture changing under it).
const arrival = (s) => s.transition ?? (s.cut ? 'cut' : 'fade')
const WIPE = 0.6
const subtitles = readSrt(deck.subtitles)

// Scenes loaded on demand, once their file is here. React shows a `lazy` component 0.3 s late
// even when its file has already arrived, so a scene that is ready is drawn directly.
const loaded = new Map()
const preload = (s) => Promise.resolve(s.preload?.()).then((file) => { if (file?.default) loaded.set(s, file.default) })

// The choice is made once, as the scene appears: a file arriving later must not restart it.
function Shown({ scene }) {
  const [Component] = useState(() => loaded.get(scene) ?? scene.Component)
  return <Component />
}

const onResize = (cb) => {
  window.addEventListener('resize', cb)
  return () => window.removeEventListener('resize', cb)
}
const windowSize = () => `${window.innerWidth}x${window.innerHeight}`

export default function Stage({ scenes }) {
  const params = new URLSearchParams(window.location.search)
  const count = scenes.length
  const clampIndex = useCallback((n) => Math.min(count - 1, Math.max(0, n)), [count])

  // `run` changes when playback restarts, so scene 0 remounts even if it is already showing.
  // `at` is when the scene was due to start: set by autoplay, null when a person moved here.
  const [{ i, run, at }, setAt] = useState(() => {
    // jump straight to a scene by id or index: ?scene=numbers or ?scene=6
    const s = params.get('scene')
    const byId = scenes.findIndex((x) => x.id === s)
    const n = Number(s)
    return { i: byId >= 0 ? byId : (s && Number.isInteger(n) ? clampIndex(n) : 0), run: 0, at: null }
  })
  // The key handler is set up once, so it reads the current scene through a ref.
  const iRef = useRef(i)
  useEffect(() => { iRef.current = i }, [i])
  const [playing, setPlaying] = useState(() => params.has('play'))
  // Extra seconds each scene lingers after its `dur`: ?hold=1.4
  // A film on a recording keeps the recording's time.
  const readHold = deck.voice ? 0 : Number(params.get('hold') ?? 0)
  // Capture mode: no dots, no badge, no cursor, no live sound.
  const clean = params.has('clean')
  const captions = !params.has('nosubs')
  const starts = useMemo(() => scenes.reduce((list, s) => [...list, { id: s.id, t: list.length ? list.at(-1).t + list.at(-1).len : 0, len: (s.dur ?? 6) + readHold }], []), [scenes, readHold])
  const playingRef = useRef(playing)
  useEffect(() => { playingRef.current = playing }, [playing])

  const show = useCallback((next, due = null) => {
    resetClock(due ?? undefined)
    setAt((p) => {
      const n = clampIndex(typeof next === 'function' ? next(p.i) : next)
      reseed(n)
      return { ...p, i: n, at: due }
    })
  }, [clampIndex])

  // A wipe covers the frame for its first half, swaps the scene, then uncovers it.
  const [wipe, setWipe] = useState(null)
  const go = useCallback((target) => {
    const next = clampIndex(target)
    if (arrival(scenes[next]) !== 'wipe') return show(next)
    setWipe({ key: Date.now(), color: groundFor(scenes[next]).bg })
    setTimeout(() => show(next), (WIPE / 2) * 1000)
  }, [clampIndex, scenes, show])

  useEffect(() => {
    const onKey = (e) => {
      // Keys typed into a field inside a scene belong to that field.
      if (e.target.closest?.('input, textarea, [contenteditable]')) return
      unlockAudio()
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); setPlaying(false); go(iRef.current + 1) }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); setPlaying(false); show((p) => p - 1) }
      if (e.key === ' ') {
        e.preventDefault()
        // With a recording the scene starts over, so that picture and voice set off together.
        const again = deck.voice && !playingRef.current
        if (again) { resetClock(); reseed(iRef.current) }
        setAt((p) => ({ ...p, run: again ? p.run + 1 : p.run, at: null }))
        setPlaying((p) => !p)
      }
      if (e.key === 'Home') { setPlaying(false); show(0) }
      if (e.key === 'End') { setPlaying(false); show(count - 1) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [show, go, count])

  // Autoplay has nowhere to go on the last scene, so it counts as stopped there.
  const autoplaying = playing && i < count - 1

  useEffect(() => {
    if (!autoplaying) return
    // Timed from when the scene was due, not from when this ran, so lateness never adds up
    // over a film. A tab that was asleep starts afresh instead of racing to catch up.
    const now = performance.now()
    const began = at !== null && now - at < 250 ? at : now
    const due = began + ((scenes[i].dur ?? 6) + readHold) * 1000
    // A wipe starts half its length early, so the swap still lands on the scene's end
    // and the film keeps the length the recorder computed.
    const wipes = arrival(scenes[i + 1]) === 'wipe'
    const cover = wipes && setTimeout(() => setWipe({ key: Date.now(), color: groundFor(scenes[i + 1]).bg }), due - now - (WIPE / 2) * 1000)
    const timer = setTimeout(() => show(i + 1, due), due - now)
    return () => { clearTimeout(timer); clearTimeout(cover) }
  }, [autoplaying, i, run, at, scenes, readHold, show])

  const scene = scenes[i]

  // Scenes loaded on demand (3D) give a `preload`; fetching them now avoids an empty
  // first half-second when the film reaches them.
  useEffect(() => { scenes.forEach((s) => preload(s).catch(() => {})) }, [scenes])

  useEffect(() => {
    if (clean) return
    scheduleCues(scene.sfx)
    return stopCues
  }, [scene, run, clean])

  useEffect(() => {
    if (!clean) setMusic(deck.music, playing)
  }, [playing, clean])

  useEffect(() => {
    if (!clean) setVoice(deck.voice, playing ? starts[i].t + sceneTime() : null)
  }, [playing, clean, i, run, starts])

  // The frame keeps the deck's shape and fits inside the window.
  const [fw, fh] = FORMATS[params.get('format') ?? deck.format] ?? FORMATS.landscape
  const [ww, wh] = useSyncExternalStore(onResize, windowSize).split('x').map(Number)
  // It is always laid out at the format's own size and scaled as a whole, so a scene
  // looks the same in a small preview, a screenshot and the recording.
  const k = Math.min(ww / fw, wh / fh)

  const frameSize = useMemo(() => ({ width: fw, height: fh }), [fw, fh])

  // What the recorder and the screenshot tool read.
  useEffect(() => {
    const fps = Number(params.get('fps')) || deck.fps || 60
    window.__gertie = {
      frame: { width: fw, height: fh },
      fps,
      total: starts.at(-1).t + starts.at(-1).len,
      music: deck.music,
      voice: deck.voice,
      subtitles,
      ids: scenes.map((s) => s.id),
      starts,
      cues: () => scenes.flatMap((s, n) => (s.sfx ?? []).map((c) => ({ t: starts[n].t + c.at, src: cueSrc(c), gain: c.gain ?? 1 }))),
      player: params.has('render') ? createPlayer({
        fps,
        starts,
        preload: () => scenes.map(preload),
        mount(n, autoplay) {
          const due = performance.now()
          resetClock(due)
          reseed(n)
          setWipe(null)
          setAt((p) => ({ i: n, run: p.run + 1, at: due }))
          setPlaying(autoplay)
        },
      }) : null,
    }
  // The URL is read once: it does not change while the page is open.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenes, starts, fw, fh])

  const ground = groundFor(scene)
  const bg = ground.bg
  const onDark = scene.ground ? true : scene.bg === tokens.bg.title || scene.bg === tokens.bg.alt
  const dotColor = onDark ? tokens.text.onDark : tokens.border

  return (
    <motion.div
      key={run}
      data-scene={i}
      data-scene-id={scene.id}
      data-scene-dur={scene.dur ?? 6}
      data-scene-count={count}
      data-playing={autoplaying ? '1' : '0'}
      onClick={(e) => {
        if (e.target.closest('input, textarea, button, [contenteditable]')) return
        unlockAudio(); setPlaying(false)
        if (e.shiftKey) show((p) => p - 1)
        else go(i + 1)
      }}
      initial={{ backgroundColor: bg }}
      animate={{ backgroundColor: bg }}
      // A cut or a wipe changes the ground at once; only the soft swap fades it.
      transition={{ duration: arrival(scene) === 'fade' ? dur.fast : 0, ease: ease.soft }}
      style={{ position: 'fixed', inset: 0, overflow: 'hidden', display: 'grid', placeItems: 'center', cursor: (clean || autoplaying) ? 'none' : 'pointer', userSelect: 'none' }}
    >
      <div data-frame style={{ position: 'relative', flex: 'none', width: fw, height: fh, transform: `scale(${k})`, overflow: 'hidden', containerType: 'size' }}>
        <StageSize.Provider value={frameSize}>
          <motion.div key={`${run}-${i}`} {...(arrival(scene) === 'fade' ? sceneSwap : {})} style={{ position: 'absolute', inset: 0 }}>
            <GroundContext.Provider value={ground}>
              <Suspense fallback={null}>
                <Shown scene={scene} />
              </Suspense>
            </GroundContext.Provider>
          </motion.div>
          {captions && scene.subtitles !== false && subtitles.length > 0 && <Subtitles cues={subtitles} start={starts[i].t} />}
          {wipe && (
            <motion.div
              key={wipe.key}
              initial={{ x: '-101%' }}
              animate={{ x: ['-101%', '0%', '101%'] }}
              transition={{ duration: WIPE, times: [0, 0.5, 1], ease: ease.inOut }}
              onAnimationComplete={() => setWipe(null)}
              style={{ position: 'absolute', inset: 0, background: wipe.color, zIndex: 50 }}
            />
          )}
        </StageSize.Provider>
      </div>

      {!clean && (
        <div style={{ position: 'fixed', bottom: 14, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 10, alignItems: 'center' }}>
          {scenes.map((s, idx) => (
            <div
              key={s.id}
              style={{
                width: idx === i ? 26 : 7,
                height: 7,
                borderRadius: 7,
                background: dotColor,
                opacity: idx === i ? 1 : 0.35,
                transition: 'opacity 0.4s ease, background 0.4s ease',
              }}
            />
          ))}
        </div>
      )}

      {autoplaying && !clean && (
        <div style={{ position: 'fixed', bottom: 12, right: 28, fontFamily: tokens.font.mono, fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: dotColor, opacity: 0.7 }}>
          ▶ auto
        </div>
      )}
    </motion.div>
  )
}
