// Depth kit: a camera, planes and a before/after wipe for flat scenes.
//
// A flat scene gets depth from planes that answer one camera differently: a far plane
// barely moves, the subject moves with the camera, a foreground plane moves more and is
// out of focus. Use inside a <Surface>; positions are its design pixels.
//
//   <Camera shots={[{ t: 0, zoom: 1 }, { t: 4, x: 120, zoom: 1.12 }]}>
//     <Backdrop />                       far: soft colour fields and a dot grid
//     <Plane depth={1}>…subject…</Plane>
//     <Bokeh />                          near: out-of-focus shapes at the edges
//   </Camera>

import { createContext, useContext, useMemo } from 'react'
import { useTime, track, span, easing, seeded } from '../engine/clock'
import { tokens } from '../theme'

const View = createContext({ x: 0, y: 0, zoom: 1 })

// The camera. `shots` are keyframes: where it looks, in pixels from the centre of the
// frame, and how close it is. On a depth-1 plane the point it looks at lands in the
// centre of the frame at any zoom. It moves nothing itself; each <Plane> reads it.
export function Camera({ shots = [{ t: 0 }], children }) {
  const t = useTime()
  const keys = useMemo(() => ({
    x: shots.map((s) => [s.t, s.x ?? 0]),
    y: shots.map((s) => [s.t, s.y ?? 0]),
    zoom: shots.map((s) => [s.t, s.zoom ?? 1]),
  }), [shots])
  const view = { x: track(t, keys.x, easing.inOut), y: track(t, keys.y, easing.inOut), zoom: track(t, keys.zoom, easing.inOut) }
  return (
    <View.Provider value={view}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>{children}</div>
    </View.Provider>
  )
}

// One layer of the scene.
//   depth  0 never moves (the far wall) · 1 moves with the camera (the subject) ·
//          above 1 is in front of the subject and moves more
//   blur   pixels of defocus. Keep it for far and near planes; the subject stays sharp.
export function Plane({ depth = 1, blur = 0, opacity = 1, children, style }) {
  const { x, y, zoom } = useContext(View)
  const k = 1 + (zoom - 1) * depth
  return (
    <div style={{
      position: 'absolute', inset: 0, opacity,
      transform: `translate(${-x * depth * k}px, ${-y * depth * k}px) scale(${k})`,
      filter: blur ? `blur(${blur}px)` : 'none', willChange: 'transform', ...style,
    }}
    >
      {children}
    </div>
  )
}

// The far wall: slow fields of one colour, a dot grid and a darker edge. Pass a second
// colour only when the film's palette has one: several hues at once read as generated.
export function Backdrop({ grid = true, depth = 0.25, colors = [tokens.text.eyebrow] }) {
  const t = useTime()
  const spots = [[18, 24, 46], [82, 30, 40], [58, 86, 52]]
  return (
    <Plane depth={depth} style={{ inset: '-12%' }}>
      {spots.map(([x, y, size], n) => (
        <div key={n} style={{
          position: 'absolute', left: `${x}%`, top: `${y}%`,
          width: `${size}%`, aspectRatio: '1', transform: `translate(calc(-50% + ${Math.sin(t * 0.25 + n * 2) * 4}cqw), calc(-50% + ${Math.cos(t * 0.2 + n) * 4}cqh))`, borderRadius: '50%',
          background: `radial-gradient(circle, ${colors[n % colors.length]} 0%, transparent 66%)`, opacity: 0.2,
        }}
        />
      ))}
      {grid && (
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.5,
          backgroundImage: `radial-gradient(${tokens.border} 1.5px, transparent 1.5px)`, backgroundSize: '44px 44px',
          maskImage: 'radial-gradient(ellipse at center, black 20%, transparent 72%)',
        }}
        />
      )}
    </Plane>
  )
}

// The near plane: a few large, soft discs drifting past the edges of the frame, like
// lights out of focus in front of the lens. They overlap the corners of the subject,
// which is what makes it sit behind them.
export function Bokeh({ n = 6, depth = 1.7, opacity = 0.55, colors = [tokens.text.eyebrow] }) {
  const t = useTime()
  return (
    <Plane depth={depth} style={{ pointerEvents: 'none' }}>
      {Array.from({ length: n }, (_, i) => {
        const side = i % 2 ? 1 : -1
        const size = 220 + seeded(i, 21) * 260
        const x = 50 + side * (43 + seeded(i, 22) * 9)
        const y = 6 + seeded(i, 23) * 88
        const c = colors[i % colors.length]
        return (
          <div key={i} style={{
            position: 'absolute', left: `${x}%`, top: `${y}%`, width: size, height: size,
            transform: `translate(calc(-50% + ${Math.cos(t * 0.3 + i * 1.7) * 1.2}cqw), calc(-50% + ${Math.sin(t * 0.4 + i) * 3}cqh))`, borderRadius: '50%', opacity,
            background: `radial-gradient(circle, ${c} 0%, ${c} 38%, transparent 70%)`,
          }}
          />
        )
      })}
    </Plane>
  )
}

// Turns a panel in space and sets it on a soft, deep shadow.
//   rot  [rx, ry] in degrees, or keyframes [[t, [rx, ry]], …]
//   shadow  false for a group of separate things, which cast their own
export function Tilt({ rot = [4, -10], lift = 1, perspective = 1800, shadow = true, children, style }) {
  const t = useTime()
  const [rx, ry] = Array.isArray(rot[0]) ? track(t, rot, easing.inOut) : rot
  const ink = tokens.skeleton.base
  return (
    <div style={{ perspective, ...style }}>
      <div style={{
        transform: `rotateX(${rx}deg) rotateY(${ry}deg)`, transformStyle: 'preserve-3d', borderRadius: tokens.radius * 2,
        boxShadow: shadow ? `0 ${2 * lift}px ${4 * lift}px ${ink}, 0 ${14 * lift}px ${28 * lift}px ${ink}, 0 ${48 * lift}px ${96 * lift}px ${ink}` : 'none',
      }}
      >
        {children}
      </div>
    </div>
  )
}

// Before and after of the same scene. `after` lies underneath; from `at` a divider
// crosses the frame and clears `before` away. Both sides read the same clock, so a
// scene that is a function of `t` stays in step across the line. `after` is drawn from
// the first frame, so its images and models are loaded before it is uncovered.
//   labels  [before, after] — short names shown at the top
export function Wipe({ at = 1.5, duration = 1, before, after, labels = ['Before', 'After'] }) {
  const t = useTime()
  const p = easing.inOut(span(t, at, at + duration))
  const moving = p > 0 && p < 1
  const chip = {
    position: 'absolute', top: 44, padding: '12px 22px', borderRadius: 99, whiteSpace: 'nowrap', zIndex: 6,
    fontFamily: tokens.font.mono, fontWeight: 700, fontSize: 24, letterSpacing: '0.14em', textTransform: 'uppercase',
    boxShadow: `0 8px 24px ${tokens.skeleton.base}`,
  }
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0 }}>{after}</div>
      {p < 1 && <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${p * 100}%)` }}>{before}</div>}

      {/* Full-width layers slid by their own width: moving `left` would lay out every frame. */}
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${p * 100}%)`, opacity: 1 - span(p, 0.75, 0.95) }}>
        <div style={{ ...chip, left: 44, background: tokens.bg.primary, color: tokens.text.muted, border: `2px solid ${tokens.border}` }}>{labels[0]}</div>
      </div>
      <div style={{ ...chip, left: 44, background: tokens.data.afterNum, color: tokens.bg.primary, opacity: span(p, 0.3, 0.5), transform: `scale(${0.9 + 0.1 * easing.back(span(p, 0.3, 0.6))})`, transformOrigin: '0 50%' }}>
        {labels[1]}
      </div>

      {moving && (
        <div style={{ position: 'absolute', inset: 0, transform: `translateX(${p * 100}%)`, zIndex: 5 }}>
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 6, marginLeft: -3, background: '#fff', boxShadow: '0 0 0 1px rgba(0,0,0,0.15), 0 0 30px rgba(255,255,255,0.8)' }}>
          <div style={{ position: 'absolute', top: '50%', left: '50%', width: 64, height: 64, margin: -32, borderRadius: '50%', background: '#fff', boxShadow: '0 6px 20px rgba(0,0,0,0.25)', display: 'grid', placeItems: 'center', fontFamily: tokens.font.mono, fontWeight: 700, fontSize: 26, color: '#222' }}>‹›</div>
        </div>
        </div>
      )}
    </div>
  )
}
