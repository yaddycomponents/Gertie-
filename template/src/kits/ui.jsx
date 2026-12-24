// Interface kit: the pieces for drawing a product screen instead of pasting a screenshot.
//
// Sizes are design pixels: place these inside a <Surface>. Its `width` is the zoom —
// 1600 shows everything 20% larger than 1920.
// Entrances take `delay`; anything that happens mid-scene takes a time on the scene clock.

import { motion } from 'framer-motion'
import { tokens } from '../theme'
import { contrast } from '../themes/_base.js'
import { fadeIn, fadeUp, popIn } from '../motion'
import { useTime, span, track, clamp, easing } from '../engine/clock'

const mono = { fontFamily: tokens.font.mono, fontSize: 13, letterSpacing: '0.14em', textTransform: 'uppercase' }
const card = {
  background: tokens.bg.primary,
  border: `1px solid ${tokens.line}`,
  borderRadius: tokens.radius * 1.5,
  boxShadow: `0 14px 40px ${tokens.skeleton.base}`,
}
const TONE = {
  good: [tokens.data.afterBar, tokens.data.afterNum, tokens.flash.good],
  bad: [tokens.data.beforeBar, tokens.data.beforeNum, tokens.flash.bad],
  note: [tokens.text.eyebrow, tokens.text.eyebrow, tokens.bg.code],
}

// ---------- placeholders ----------

// A grey bar standing in for text.
export function Bar({ w = '60%', h = 8, style }) {
  return <span style={{ display: 'block', width: w, height: h, borderRadius: 99, background: tokens.skeleton.base, flex: 'none', ...style }} />
}

// Of the page and the text colour, whichever reads better on a filled background.
const hex = (c) => typeof c === 'string' && /^#[0-9a-f]{3,6}$/i.test(c)
const readableOn = (fill) => (hex(fill) && hex(tokens.bg.primary) && hex(tokens.text.primary)
  && contrast(tokens.bg.primary, fill) > contrast(tokens.text.primary, fill) ? tokens.bg.primary : tokens.text.primary)

export function Avatar({ initials, size = 44, tone = 'peach' }) {
  const fill = initials ? tokens.data[tone] : tokens.skeleton.base
  return (
    <span style={{
      width: size, height: size, borderRadius: '50%', flex: 'none', display: 'grid', placeItems: 'center',
      background: fill,
      color: readableOn(fill), fontFamily: tokens.font.body, fontWeight: 600, fontSize: size * 0.36,
    }}
    >
      {initials}
    </span>
  )
}

// ---------- the shell ----------

// A whole product screen: a nav rail, a header with a breadcrumb and search, and a
// content area for the scene. Keep one shell on screen and move the focus inside it.
export function AppShell({ section, title, nav = 7, active = 1, children }) {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', background: tokens.bg.primary, fontFamily: tokens.font.body, color: tokens.text.primary }}>
      <div style={{ width: 64, flex: 'none', background: tokens.bg.title, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 15, paddingTop: 16 }}>
        <span style={{ width: 22, height: 22, background: tokens.text.onDark, transform: 'rotate(45deg)', margin: '4px 0 12px' }} />
        {Array.from({ length: nav }, (_, n) => (
          <span key={n} style={{ width: 26, height: 26, borderRadius: 8, background: tokens.text.onDark, opacity: n === active ? 0.5 : 0.16 }} />
        ))}
      </div>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ height: 60, flex: 'none', display: 'flex', alignItems: 'center', gap: 12, padding: '0 28px', borderBottom: `1px solid ${tokens.line}` }}>
          {section && <span style={{ fontSize: 16, color: tokens.text.muted }}>{section}</span>}
          {section && <span style={{ color: tokens.text.muted, opacity: 0.6 }}>›</span>}
          <span style={{ fontSize: 18, fontWeight: 600 }}>{title}</span>
          <span style={{ flex: 1 }} />
          <span style={{ width: 240, height: 34, borderRadius: 10, border: `1px solid ${tokens.line}`, background: tokens.bg.code, display: 'flex', alignItems: 'center', gap: 10, padding: '0 12px' }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={tokens.text.muted} strokeWidth="2.4" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
            <Bar w="52%" h={6} />
          </span>
          <Avatar size={34} />
        </div>
        <div style={{ position: 'relative', flex: 1, minHeight: 0, background: tokens.bg.code, overflow: 'hidden' }}>{children}</div>
      </div>
    </div>
  )
}

// A titled card inside the shell.
export function Panel({ title, action, delay = 0, children, style }) {
  return (
    <motion.div {...fadeUp({ delay, y: 22, duration: 0.6 })} style={{ ...card, overflow: 'hidden', display: 'flex', flexDirection: 'column', ...style }}>
      {title && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '18px 24px', borderBottom: `1px solid ${tokens.line}` }}>
          <span style={{ fontSize: 20, fontWeight: 600, color: tokens.text.primary }}>{title}</span>
          <span style={{ flex: 1 }} />
          {action}
        </div>
      )}
      {children}
    </motion.div>
  )
}

// A plain window with a title bar, for anything that is not a full product shell.
export function Window({ title, delay = 0, children, style }) {
  return (
    <motion.div {...fadeUp({ delay, y: 24 })} style={{ ...card, border: `1.5px solid ${tokens.border}`, display: 'flex', flexDirection: 'column', overflow: 'hidden', ...style }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '13px 18px', borderBottom: `1px solid ${tokens.line}`, background: tokens.bg.code }}>
        {[0, 1, 2].map((n) => <span key={n} style={{ width: 12, height: 12, borderRadius: '50%', background: tokens.line }} />)}
        <span style={{ ...mono, marginLeft: 12, color: tokens.text.muted }}>{title}</span>
      </div>
      <div style={{ position: 'relative', flex: 1, display: 'flex', minHeight: 0 }}>{children}</div>
    </motion.div>
  )
}

// One row of a list: an avatar and two lines. With `name` the row is real, without it
// the row is placeholder bars.
export function ListItem({ initials, tone, name, preview, meta, active = false, delay = 0, children }) {
  return (
    <motion.div
      {...fadeIn({ delay, duration: 0.4 })}
      style={{
        display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px',
        background: active ? tokens.bg.code : 'transparent',
        boxShadow: active ? `inset 3px 0 0 ${tokens.text.eyebrow}` : 'none',
        borderBottom: `1px solid ${tokens.line}`,
      }}
    >
      <Avatar initials={initials} tone={tone} size={40} />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: name ? 4 : 10 }}>
        {name ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 17, fontWeight: 600, whiteSpace: 'nowrap' }}>{name}</span>
              <span style={{ flex: 1 }} />
              {meta && <span style={{ fontSize: 13, color: tokens.text.muted }}>{meta}</span>}
            </div>
            <span style={{ fontSize: 15, color: tokens.text.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{preview}</span>
          </>
        ) : (
          <>
            <Bar w="48%" h={9} />
            <Bar w="82%" h={7} />
          </>
        )}
        {children}
      </div>
    </motion.div>
  )
}

// ---------- messages ----------

// A four-point spark: the mark for "the assistant did this".
export function Spark({ size = 18, delay = 0, color = tokens.text.eyebrow }) {
  return (
    <motion.svg {...popIn({ delay })} width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
      <path d="M12 1 C12.8 7.5 16.5 11.2 23 12 C16.5 12.8 12.8 16.5 12 23 C11.2 16.5 7.5 12.8 1 12 C7.5 11.2 11.2 7.5 12 1 Z" fill={color} />
    </motion.svg>
  )
}

// An email thread: a subject line over a stack of <Msg>.
export function Thread({ subject, delay = 0, children, style }) {
  return (
    <Panel title={subject} delay={delay} style={style}>
      <div style={{ padding: '0 24px 20px', marginTop: -1 }}>{children}</div>
    </Panel>
  )
}

// One message. `ai` swaps the avatar for the spark and adds a badge.
export function Msg({ initials, tone, name, time, ai = false, badge, delay = 0, children }) {
  return (
    <motion.div {...fadeUp({ delay, y: 16, duration: 0.5 })} style={{ display: 'flex', gap: 16, padding: '20px 0', borderTop: `1px solid ${tokens.line}` }}>
      {ai ? (
        <span style={{ width: 44, height: 44, borderRadius: '50%', flex: 'none', display: 'grid', placeItems: 'center', background: tokens.bg.code, border: `1px solid ${tokens.text.eyebrow}` }}>
          <Spark size={20} delay={delay + 0.1} />
        </span>
      ) : <Avatar initials={initials} tone={tone} />}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <span style={{ fontSize: 18, fontWeight: 600 }}>{name}</span>
          {ai && <span style={{ ...mono, fontSize: 11, padding: '4px 10px', borderRadius: 99, color: tokens.text.eyebrow, border: `1px solid ${tokens.text.eyebrow}` }}>{badge ?? 'Auto-reply'}</span>}
          <span style={{ flex: 1 }} />
          <span style={{ fontSize: 14, color: tokens.text.muted }}>{time}</span>
        </div>
        <div style={{ position: 'relative', fontSize: 18, lineHeight: 1.55 }}>{children}</div>
      </div>
    </motion.div>
  )
}

// A file chip.
export function Attach({ name, delay = 0 }) {
  return (
    <motion.span {...popIn({ delay })} style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '9px 14px', borderRadius: 10, border: `1px solid ${tokens.line}`, background: tokens.bg.code, fontSize: 15, fontWeight: 500 }}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={tokens.text.muted} strokeWidth="2" strokeLinejoin="round"><path d="M6 2h8l5 5v15H6z" /><path d="M14 2v5h5" /></svg>
      {name}
    </motion.span>
  )
}

// A tick and a label: "Sent automatically".
export function Sent({ label = 'Sent automatically', delay = 0 }) {
  return (
    <motion.span {...popIn({ delay })} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 600, color: tokens.data.afterNum }}>
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={tokens.data.afterNum} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 L9 17 L4 12" /></svg>
      {label}
    </motion.span>
  )
}

// A chat bubble, for conversations that are not email.
export function Bubble({ who, mine = false, delay = 0, children, style }) {
  return (
    <motion.div
      {...fadeUp({ delay, y: 14, duration: 0.5 })}
      style={{
        alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '78%', padding: '14px 20px',
        borderRadius: tokens.radius * 1.5, border: `1px solid ${tokens.line}`,
        background: mine ? tokens.data.mint : tokens.bg.code, fontSize: 18, lineHeight: 1.4, ...style,
      }}
    >
      {who && <div style={{ ...mono, fontSize: 11, color: tokens.text.muted, marginBottom: 6 }}>{who}</div>}
      {children}
    </motion.div>
  )
}

// Text that types itself from `start`. It reserves its full size, so nothing reflows.
export function Typed({ text, start = 0, cps = 42 }) {
  const t = useTime()
  const n = clamp(Math.floor((t - start) * cps), 0, text.length)
  const typing = t >= start && n < text.length
  return (
    <span>
      {text.slice(0, n)}
      <span style={{ opacity: typing ? 1 : 0, marginRight: '-0.6em' }}>▍</span>
      <span style={{ opacity: 0 }}>{text.slice(n)}</span>
    </span>
  )
}

// Three bouncing dots shown between two times: "something is being written".
export function Composing({ from, to, style }) {
  const t = useTime()
  return (
    <span style={{ display: 'inline-flex', gap: 6, alignItems: 'flex-end', height: 20, opacity: t >= from && t < to ? 1 : 0, ...style }}>
      {[0, 1, 2].map((n) => (
        <span key={n} style={{ width: 9, height: 9, borderRadius: '50%', background: tokens.text.eyebrow, transform: `translateY(${-Math.abs(Math.sin(t * 6 - n * 0.7)) * 7}px)` }} />
      ))}
    </span>
  )
}

// ---------- controls ----------

// A button that dips at `pressAt`.
export function Button({ children, pressAt, delay = 0, style }) {
  const t = useTime()
  const press = pressAt === undefined ? 0 : Math.sin(Math.PI * span(t, pressAt, pressAt + 0.3))
  return (
    <motion.div {...fadeUp({ delay, y: 10, duration: 0.5 })} style={{ flex: 'none', ...style }}>
      <div style={{ ...mono, padding: '13px 22px', borderRadius: tokens.radius, background: tokens.text.primary, color: tokens.bg.primary, transform: `scale(${1 - press * 0.08})` }}>
        {children}
      </div>
    </motion.div>
  )
}

// A switch that flips on at `onAt`.
export function Toggle({ onAt = Infinity, on = false }) {
  const t = useTime()
  const p = on ? 1 : easing.out(span(t, onAt, onAt + 0.25))
  return (
    <span style={{ flex: 'none', width: 52, height: 28, borderRadius: 99, padding: 3, background: p > 0.5 ? tokens.data.afterBar : tokens.line }}>
      <span style={{ display: 'block', width: 22, height: 22, borderRadius: '50%', background: tokens.bg.primary, transform: `translateX(${p * 24}px)` }} />
    </span>
  )
}

// A capability with a switch: a title, one line, and a toggle that flips at `onAt`.
export function Feature({ title, sub, onAt, on, delay = 0 }) {
  const t = useTime()
  const lit = on || t >= (onAt ?? Infinity)
  return (
    <motion.div
      {...fadeUp({ delay, y: 14, duration: 0.5 })}
      style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 18px', borderRadius: tokens.radius * 1.5, border: `1px solid ${lit ? tokens.data.afterBar : tokens.line}`, background: lit ? tokens.flash.good : 'transparent' }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 17, fontWeight: 600 }}>{title}</div>
        <div style={{ fontSize: 14, color: tokens.text.primary, opacity: 0.85, marginTop: 3 }}>{sub}</div>
      </div>
      <Toggle onAt={onAt} on={on} />
    </motion.div>
  )
}

// A status chip.
export function Pill({ children, tone = 'good', delay = 0, style }) {
  const [, ink, fill] = TONE[tone]
  return (
    <motion.span {...popIn({ delay })} style={{ ...mono, fontSize: 11, flex: 'none', padding: '5px 11px', borderRadius: 99, color: ink, background: `color-mix(in srgb, ${fill} 30%, transparent)`, border: `1px solid ${ink}`, ...style }}>
      {children}
    </motion.span>
  )
}

// An old value struck through at `at`, with the new value arriving beside it.
export function Strike({ from, to, at = 0 }) {
  const t = useTime()
  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 12 }}>
      <span style={{ position: 'relative', color: tokens.text.muted }}>
        {from}
        <span style={{ position: 'absolute', left: 0, top: '52%', height: 2, width: '100%', transform: `scaleX(${span(t, at, at + 0.4)})`, transformOrigin: '0 50%', background: tokens.data.beforeBar }} />
      </span>
      <span style={{ fontWeight: 600, color: tokens.data.afterNum, opacity: span(t, at + 0.35, at + 0.7) }}>{to}</span>
    </span>
  )
}

// One figure with a label above it. Children are the value: text, a <Strike>, a <CountUp>.
export function Stat({ label, delay = 0, children }) {
  return (
    <motion.div {...fadeUp({ delay, y: 12, duration: 0.5 })} style={{ flex: 1, minWidth: 0, padding: '20px 24px', borderLeft: `1px solid ${tokens.line}` }}>
      <div style={{ ...mono, fontSize: 11, color: tokens.text.muted, marginBottom: 10 }}>{label}</div>
      <div style={{ fontFamily: tokens.font.mono, fontSize: 30, fontWeight: 700, color: tokens.text.primary }}>{children}</div>
    </motion.div>
  )
}

// The one line of narration, in a pill at the bottom of the screen.
export function Caption({ children, delay = 0 }) {
  return (
    <motion.div {...fadeUp({ delay, y: 12, duration: 0.6 })} style={{ position: 'absolute', left: 0, right: 0, bottom: 26, display: 'flex', justifyContent: 'center', zIndex: 4 }}>
      <span style={{ ...card, borderRadius: 99, display: 'inline-flex', alignItems: 'center', gap: 10, padding: '12px 22px', fontSize: 17, color: tokens.text.primary }}>
        <Spark size={15} delay={delay + 0.1} />
        {children}
      </span>
    </motion.div>
  )
}

// A pointer that glides between points and clicks.
//   path   [[time, x, y], …] — positions in the Surface's pixels
//   clicks [time, …]
export function Cursor({ path, clicks = [] }) {
  const t = useTime()
  const [x, y] = track(t, path.map(([k, px, py]) => [k, [px, py]]))
  const click = clicks.find((c) => t >= c && t < c + 0.45)
  const p = click === undefined ? 0 : span(t, click, click + 0.45)
  const press = click === undefined ? 0 : Math.sin(Math.PI * span(t, click, click + 0.3))
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: span(t, path[0][0], path[0][0] + 0.3), pointerEvents: 'none', zIndex: 5 }}>
      {click !== undefined && (
        <span style={{ position: 'absolute', left: -26, top: -26, width: 52, height: 52, borderRadius: '50%', border: `2px solid ${tokens.text.eyebrow}`, transform: `scale(${0.3 + p})`, opacity: 1 - p }} />
      )}
      <svg viewBox="0 0 24 24" width="34" height="34" style={{ display: 'block', transform: `scale(${1 - press * 0.22})`, transformOrigin: '0 0' }}>
        <path d="M3 2 L3 19 L8 14.5 L11.5 22 L14.5 20.6 L11 13.2 L18 13 Z" fill={tokens.text.primary} stroke={tokens.bg.primary} strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

// ---------- code ----------

const codeBox = { fontFamily: tokens.font.mono, fontSize: 18, lineHeight: 1.7, color: tokens.text.primary, background: tokens.bg.code, borderRadius: tokens.radius, padding: '16px 0' }

// A code block. `marks` tints chosen lines: { 2: 'good', 5: 'bad', 7: 'note' }.
export function Code({ lines, marks = {}, delay = 0, step = 0.07, style }) {
  return (
    <div style={{ ...codeBox, ...style }}>
      {lines.map((text, n) => {
        const tone = TONE[marks[n]]
        return (
          <motion.div
            key={n}
            {...fadeUp({ delay: delay + n * step, y: 8, duration: 0.4 })}
            style={{ display: 'flex', gap: 20, padding: '0 24px', whiteSpace: 'pre', background: tone ? tone[2] : 'transparent', boxShadow: tone ? `inset 3px 0 0 ${tone[0]}` : 'none' }}
          >
            <span style={{ color: tokens.text.muted, opacity: 0.6, width: '1.4em', textAlign: 'right', flex: 'none' }}>{n + 1}</span>
            <span>{text}</span>
          </motion.div>
        )
      })}
    </div>
  )
}

// A diff: lines are ['+', text], ['-', text] or [' ', text].
export function Diff({ lines, delay = 0, step = 0.09, style }) {
  return (
    <div style={{ ...codeBox, ...style }}>
      {lines.map(([sign, text], n) => {
        const tone = sign === '+' ? TONE.good : sign === '-' ? TONE.bad : null
        return (
          <motion.div
            key={n}
            {...fadeUp({ delay: delay + n * step, y: 8, duration: 0.4 })}
            style={{ display: 'flex', gap: 16, padding: '0 24px', whiteSpace: 'pre', background: tone ? tone[2] : 'transparent', color: tone ? tone[1] : tokens.text.primary }}
          >
            <span style={{ flex: 'none', width: '1em' }}>{sign}</span>
            <span>{text}</span>
          </motion.div>
        )
      })}
    </div>
  )
}

// A block progress bar that fills between two times.
export function Progress({ start = 0, duration = 1.5, cells = 24, style }) {
  const t = useTime()
  const done = Math.round(span(t, start, start + duration) * cells)
  return (
    <div style={{ display: 'flex', gap: 5, ...style }}>
      {Array.from({ length: cells }, (_, n) => (
        <span key={n} style={{ width: 16, height: 28, borderRadius: 2, background: n < done ? tokens.data.afterBar : tokens.skeleton.base }} />
      ))}
    </div>
  )
}
