// Recap kit: the parts a year-in-review film needs on almost every card. All of them run
// on the scene clock, so a frame can be reproduced exactly, and all of them take their
// colours from the scene's ground (engine/ground) unless told otherwise.
//
//   <Grain />                                  film grain over the whole frame
//   <Swirl x={1400} y={300} size={900} />      a liquid shape in the accent's own hue
//   <BigNum to={114} at={0.4} />               a count that never changes width
//   <Sticker at={2.1}>4.4×</Sticker>           a stamp that lands on the beat
//   <Confetti at={3} />                        a burst for the payoff
//   <BarList items={[{ label, value }]} />     bars sized by value, labels that fold
//   <TradingCard at={0.5}>…</TradingCard>      a collectible card with a passing sheen
//
// Use inside a <Surface>; positions and sizes are its design pixels.
import { useId } from 'react'
import { tokens } from '../theme'
import { useTime, span, easing, seeded, lerp } from '../engine/clock'
import { useGround } from '../engine/ground'

// Grain hides gradient banding after video compression and gives flat grounds a surface.
// Keep it between 0.04 and 0.08.
export function Grain({ opacity = 0.06, scale = 0.9 }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg aria-hidden data-bleed style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', mixBlendMode: 'overlay', opacity, zIndex: 40 }}>
      <filter id={`grain${id}`}>
        <feTurbulence type="fractalNoise" baseFrequency={scale} numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#grain${id})`} />
    </svg>
  )
}

// A soft liquid shape: one hue, its edge rippled by noise, drifting slowly. Drawn once and
// moved by transform, so it costs nothing per frame. Keep it behind shapes, never behind
// words.
export function Swirl({ x = 1400, y = 300, size = 900, color, opacity = 0.55, drift = 30, seed = 1 }) {
  const t = useTime()
  const ground = useGround()
  const c = color ?? ground.accent
  const id = useId().replace(/:/g, '')
  const dx = Math.sin(t * 0.35 + seed) * drift
  const dy = Math.cos(t * 0.28 + seed * 2) * drift
  return (
    <svg aria-hidden data-bleed viewBox="0 0 100 100" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity, transform: `translate(${dx}px, ${dy}px) rotate(${t * 4 + seed * 40}deg)`, pointerEvents: 'none' }}>
      <defs>
        <radialGradient id={`sw${id}`}>
          <stop offset="0%" stopColor={c} stopOpacity="1" />
          <stop offset="55%" stopColor={c} stopOpacity="0.6" />
          <stop offset="100%" stopColor={c} stopOpacity="0" />
        </radialGradient>
        <filter id={`swf${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={seed} />
          <feDisplacementMap in="SourceGraphic" scale="14" />
        </filter>
      </defs>
      <ellipse cx="50" cy="50" rx="40" ry="32" fill={`url(#sw${id})`} filter={`url(#swf${id})`} />
    </svg>
  )
}

// A big number that counts up on the clock. The final value sits invisibly underneath, so
// the width is set from the first frame and nothing around it shifts while it counts.
export function BigNum({ to, from = 0, at = 0, duration = 1.4, decimals = 0, prefix = '', suffix = '', size = 320, color, glow = false, font = tokens.font.display, style }) {
  const t = useTime()
  const ground = useGround()
  const c = color ?? ground.accent
  const p = easing.out(span(t, at, at + duration))
  const show = (v) => `${prefix}${v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`
  const shadow = glow ? `0 0 0.04em ${c}, 0 0 0.18em color-mix(in srgb, ${c} 55%, transparent), 0 0 0.5em color-mix(in srgb, ${c} 25%, transparent)` : 'none'
  return (
    <span style={{ display: 'inline-grid', fontFamily: font, fontSize: size, lineHeight: 0.9, fontVariantNumeric: 'tabular-nums', color: c, opacity: span(t, at - 0.05, at + 0.15), ...style }}>
      <span aria-hidden style={{ gridArea: '1 / 1', visibility: 'hidden' }}>{show(to)}</span>
      <span style={{ gridArea: '1 / 1', textShadow: shadow }}>{show(lerp(from, to, p))}</span>
    </span>
  )
}

// A stamp: lands from large with a small overshoot on the beat `at`. Give it its own
// position; keep it clear of the number it annotates (the layout check reports overlap).
export function Sticker({ children, at = 0, rot = -8, color, ink, size = 56, style }) {
  const t = useTime()
  const ground = useGround()
  const p = span(t, at, at + 0.28)
  const scale = p < 1 ? lerp(1.8, 1, easing.back(p)) : 1
  return (
    <span style={{
      display: 'inline-block', padding: '0.12em 0.45em', borderRadius: '0.3em', fontFamily: tokens.font.display, fontWeight: 800, fontSize: size,
      background: color ?? ground.accent, color: ink ?? ground.bg, opacity: span(t, at, at + 0.08), transform: `rotate(${rot}deg) scale(${scale})`, ...style,
    }}
    >
      {children}
    </span>
  )
}

// A burst of paper from the top edge for the payoff, in the ground's accent and ink.
export function Confetti({ at = 0, n = 70, colors, width = 1920, height = 1080 }) {
  const t = useTime()
  const ground = useGround()
  const palette = colors ?? [ground.accent, ground.ink]
  if (t < at) return null
  const s = t - at
  return (
    <div aria-hidden data-bleed style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {Array.from({ length: n }, (_, i) => {
        const x = seeded(i, 1) * width
        const fall = 260 + seeded(i, 2) * 320
        const y = -40 + s * fall + Math.sin(s * 3 + i) * 12
        if (y > height + 40) return null
        const w = 10 + seeded(i, 3) * 10
        return (
          <span key={i} style={{
            position: 'absolute', left: x + Math.sin(s * 2 + i) * 30, top: y, width: w, height: w * 0.45,
            background: palette[i % palette.length], transform: `rotate(${s * (120 + seeded(i, 4) * 240)}deg)`, opacity: 0.9,
          }}
          />
        )
      })}
    </div>
  )
}

// Bars sized by value, growing in order. A label too wide for its column folds onto a
// second line instead of shrinking. The first bar is the accent; the rest are quiet.
export function BarList({ items, at = 0, step = 0.15, width = 1100, label = 380, size = 40, max, color, quiet }) {
  const t = useTime()
  const ground = useGround()
  const top = max ?? Math.max(...items.map((x) => x.value))
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `${label}px ${width - label}px`, rowGap: size * 0.5, columnGap: 28, alignItems: 'center', fontFamily: tokens.font.body, color: ground.ink }}>
      {items.map((x, n) => {
        const p = easing.out(span(t, at + n * step, at + n * step + 0.7))
        const fill = n === 0 ? (color ?? ground.accent) : (quiet ?? `color-mix(in srgb, ${ground.ink} 30%, transparent)`)
        return [
          <div key={`l${n}`} style={{ fontSize: size * 0.8, lineHeight: 1.1, textAlign: 'right', opacity: span(t, at + n * step, at + n * step + 0.3) }}>{x.label}</div>,
          <div key={`b${n}`} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ height: size, width: `${(x.value / top) * 85}%`, clipPath: `inset(0 ${(1 - p) * 100}% 0 0 round ${size * 0.18}px)`, background: fill, borderRadius: size * 0.18 }} />
            <span style={{ fontFamily: tokens.font.mono, fontSize: size * 0.7, fontVariantNumeric: 'tabular-nums', opacity: p }}>{x.display ?? Math.round(x.value * p).toLocaleString('en-US')}</span>
          </div>,
        ]
      })}
    </div>
  )
}

// The number-one item as a collectible card, with a sheen sweeping across after `at`.
// Wrap it in <Tilt> inside a <Camera> move for depth; a card tilted on a flat frame looks
// pasted.
export function TradingCard({ children, at = 0, width = 520, height = 720, color, style }) {
  const t = useTime()
  const ground = useGround()
  const sweep = span(t, at + 0.4, at + 1.6)
  return (
    <div style={{
      position: 'relative', width, height, borderRadius: 28, overflow: 'hidden',
      background: `linear-gradient(160deg, ${color ?? ground.accent}, color-mix(in srgb, ${color ?? ground.accent} 55%, ${ground.bg}))`,
      color: ground.bg, boxShadow: '0 40px 90px rgba(0, 0, 0, 0.35)', ...style,
    }}
    >
      {children}
      {sweep > 0 && sweep < 1 && (
        <div aria-hidden style={{ position: 'absolute', top: 0, bottom: 0, width: width * 0.5, left: 0, background: 'linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.45), transparent)', transform: `translateX(${lerp(-width * 0.6, width * 1.1, sweep)}px) skewX(-12deg)` }} />
      )}
    </div>
  )
}
