import { Suspense, useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { motion } from 'framer-motion'
import { tokens, ease, dur } from '../theme'
import { sceneSwap } from '../motion'
import { deck } from '../deck'
import { resetClock } from '../engine/clock'
import { FORMATS, StageSize } from '../engine/frame'
import { scheduleCues, stopCues, setMusic, unlockAudio, cueSrc } from '../engine/audio'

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
  const [{ i, run }, setAt] = useState(() => {
    // jump straight to a scene by id or index: ?scene=numbers or ?scene=6
    const s = params.get('scene')
    const byId = scenes.findIndex((x) => x.id === s)
    const n = Number(s)
    return { i: byId >= 0 ? byId : (s && Number.isInteger(n) ? clampIndex(n) : 0), run: 0 }
  })
  const [playing, setPlaying] = useState(() => params.has('play'))
  // Extra seconds each scene lingers after its `dur`: ?hold=1.4
  const readHold = Number(params.get('hold') ?? 0)
  // Capture mode: no dots, no badge, no cursor, no live sound.
  const clean = params.has('clean')

  const show = useCallback((next) => {
    resetClock()
    setAt((p) => ({ ...p, i: clampIndex(typeof next === 'function' ? next(p.i) : next) }))
  }, [clampIndex])

  useEffect(() => {
    const onKey = (e) => {
      // Keys typed into a field inside a scene belong to that field.
      if (e.target.closest?.('input, textarea, [contenteditable]')) return
      unlockAudio()
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); setPlaying(false); show((p) => p + 1) }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); setPlaying(false); show((p) => p - 1) }
      if (e.key === ' ') { e.preventDefault(); setPlaying((p) => !p) }
      if (e.key === 'Home') { setPlaying(false); show(0) }
      if (e.key === 'End') { setPlaying(false); show(count - 1) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [show, count])

  // Autoplay has nowhere to go on the last scene, so it counts as stopped there.
  const autoplaying = playing && i < count - 1

  useEffect(() => {
    if (!autoplaying) return
    const ms = ((scenes[i].dur ?? 6) + readHold) * 1000
    const timer = setTimeout(() => show((p) => p + 1), ms)
    return () => clearTimeout(timer)
  }, [autoplaying, i, run, scenes, readHold, show])

  const scene = scenes[i]

  // Scenes loaded on demand (3D) give a `preload`; fetching them now avoids an empty
  // first half-second when the film reaches them.
  useEffect(() => { scenes.forEach((s) => s.preload?.()) }, [scenes])

  useEffect(() => {
    if (clean) return
    scheduleCues(scene.sfx)
    return stopCues
  }, [scene, run, clean])

  useEffect(() => {
    if (!clean) setMusic(deck.music, playing)
  }, [playing, clean])

  // The frame keeps the deck's shape and fits inside the window.
  const [fw, fh] = FORMATS[params.get('format') ?? deck.format] ?? FORMATS.landscape
  const [ww, wh] = useSyncExternalStore(onResize, windowSize).split('x').map(Number)
  // It is always laid out at the format's own size and scaled as a whole, so a scene
  // looks the same in a small preview, a screenshot and the recording.
  const k = Math.min(ww / fw, wh / fh)

  const frameSize = useMemo(() => ({ width: fw, height: fh }), [fw, fh])

  // What the recorder and the screenshot tool read.
  useEffect(() => {
    const length = (s) => (s.dur ?? 6) + readHold
    window.__gertie = {
      frame: { width: fw, height: fh },
      total: scenes.reduce((sum, s) => sum + length(s), 0),
      music: deck.music,
      ids: scenes.map((s) => s.id),
      starts: scenes.reduce((list, s) => [...list, { id: s.id, t: list.length ? list.at(-1).t + list.at(-1).len : 0, len: length(s) }], []),
      cues() {
        let t = 0
        return scenes.flatMap((s) => {
          const cues = (s.sfx ?? []).map((c) => ({ t: t + c.at, src: cueSrc(c), gain: c.gain ?? 1 }))
          t += length(s)
          return cues
        })
      },
      // Restart from the first scene in autoplay; returns the wall-clock start in ms.
      start() {
        resetClock()
        setAt((p) => ({ i: 0, run: p.run + 1 }))
        setPlaying(true)
        return Date.now()
      },
    }
  }, [scenes, readHold, fw, fh])

  const Scene = scene.Component
  const bg = scene.bg ?? tokens.bg.primary
  const onDark = scene.bg === tokens.bg.title || scene.bg === tokens.bg.alt
  const dotColor = onDark ? tokens.text.onDark : tokens.border

  return (
    <motion.div
      data-scene={i}
      data-scene-id={scene.id}
      data-scene-dur={scene.dur ?? 6}
      data-scene-count={count}
      data-playing={autoplaying ? '1' : '0'}
      onClick={(e) => {
        if (e.target.closest('input, textarea, button, [contenteditable]')) return
        unlockAudio(); setPlaying(false); show((p) => p + (e.shiftKey ? -1 : 1))
      }}
      animate={{ backgroundColor: bg }}
      transition={{ duration: dur.fast, ease: ease.soft }}
      style={{ position: 'fixed', inset: 0, overflow: 'hidden', display: 'grid', placeItems: 'center', cursor: (clean || autoplaying) ? 'none' : 'pointer', userSelect: 'none' }}
    >
      <div data-frame style={{ position: 'relative', flex: 'none', width: fw, height: fh, transform: `scale(${k})`, overflow: 'hidden', containerType: 'size' }}>
        <StageSize.Provider value={frameSize}>
          <motion.div key={`${run}-${i}`} {...(scenes[i].cut ? {} : sceneSwap)} style={{ position: 'absolute', inset: 0 }}>
            <Suspense fallback={null}>
              <Scene />
            </Suspense>
          </motion.div>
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
                transition: 'width 0.4s ease, opacity 0.4s ease, background 0.4s ease',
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
