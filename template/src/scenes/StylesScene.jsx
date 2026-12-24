import Diamond from '../components/Diamond'
import { Kicker, Line } from '../components/Text'
import { useTime, clamp } from '../engine/clock'
import { tokens } from '../theme'
import { defineTheme } from '../themes/_base'
import * as ledger from '../themes/ledger'
import * as signal from '../themes/signal'
import * as slate from '../themes/slate'
import * as neon from '../themes/neon'
import * as broadsheet from '../themes/broadsheet'
import * as recap from '../themes/recap'
import * as storybook from '../themes/storybook'

// The eighth style is made on the spot, to show what five colours give you.
/* eslint-disable gertie/theme -- a style being made is the one place a scene names colours */
const yours = defineTheme({
  id: 'yours', name: 'Yours', mood: 'defineTheme({ paper, ink, accent })',
  paper: '#FFFFFF', ink: '#0F172A', accent: '#FF5A1F', good: '#0E9F6E', bad: '#E11D48', radius: 16,
})
/* eslint-enable gertie/theme */
const STYLES = [ledger, signal, slate, neon, broadsheet, recap, storybook, yours]
const LEAD = 1.3
const STEP = 1.05

// This scene shows every style, so it loads every style's fonts.
for (const style of STYLES) {
  if (!style.meta.fonts || document.querySelector(`link[href="${style.meta.fonts}"]`)) continue
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = style.meta.fonts
  document.head.append(link)
}

const fade = 'background 0.45s ease, color 0.45s ease, border-color 0.45s ease, border-radius 0.45s ease'

// One slide, re-skinned by each style in turn. Only the token set changes.
export default function StylesScene() {
  const t = useTime()
  const n = clamp(Math.floor((t - LEAD) / STEP), 0, STYLES.length - 1)
  const { tokens: k, meta } = STYLES[n]

  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.6cqw' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Diamond size={8} color={tokens.text.eyebrow} delay={0.3} />
        <Kicker delay={0.2}>Same slide · one line changed</Kicker>
        <Diamond size={8} color={tokens.text.eyebrow} delay={0.3} />
      </div>

      {/* A showcase of other styles' colours: not held to this style's taste check. */}
      <div data-taste-skip style={{
        width: '56cqw', height: '31.5cqw', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5cqw',
        background: k.bg.primary, border: `2px solid ${k.border}`, borderRadius: k.radius * 2, boxShadow: `0 1.4cqw 4cqw ${tokens.skeleton.base}`, transition: fade,
      }}
      >
        <div style={{ fontFamily: k.font.mono, fontSize: '1cqw', letterSpacing: '0.3em', textTransform: 'uppercase', color: k.text.eyebrow, transition: fade }}>Quarter in review</div>
        <div style={{ fontFamily: k.font.display, fontWeight: k.font.displayWeight, fontSize: '4.2cqw', lineHeight: 1.05, color: k.text.primary, textShadow: k.glow, transition: fade }}>Faster, by design</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9cqw', width: '34cqw', marginTop: '0.8cqw' }}>
          {[['Before', '3.2 s', 100, k.data.beforeBar, k.data.beforeNum], ['After', '1.1 s', 34, k.data.afterBar, k.data.afterNum]].map(([label, value, width, bar, num]) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '1.2cqw', fontFamily: k.font.mono, fontSize: '1.15cqw' }}>
              <span style={{ width: '5cqw', color: k.text.muted, transition: fade }}>{label}</span>
              <span style={{ flex: 1 }}>
                <span style={{ display: 'block', width: `${width}%`, height: '1.3cqw', background: bar, borderRadius: k.radius / 2, transition: fade }} />
              </span>
              <span style={{ width: '5cqw', fontWeight: 700, color: num, transition: fade }}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.7cqw' }}>
        {STYLES.map((style, i) => (
          <span key={style.meta.id} style={{ width: i === n ? '2.4cqw' : '0.7cqw', height: '0.7cqw', borderRadius: 99, background: style.tokens.bg.title, border: `1px solid ${tokens.border}`, transition: fade }} />
        ))}
      </div>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: tokens.font.mono, fontWeight: 700, fontSize: tokens.type.metric, letterSpacing: '0.2em', textTransform: 'uppercase', color: tokens.text.primary }}>{meta.name}</div>
        <Line size={tokens.type.rowLabel} color={tokens.text.muted}>{meta.mood}</Line>
      </div>

      {/* Asks the browser for every style's fonts before their turn comes. */}
      <div aria-hidden style={{ position: 'absolute', opacity: 0, pointerEvents: 'none' }}>
        {STYLES.map((style) => <span key={style.meta.id} style={{ fontFamily: style.tokens.font.display, fontWeight: style.tokens.font.displayWeight }}>Aa<b style={{ fontFamily: style.tokens.font.mono }}>0</b></span>)}
      </div>
    </div>
  )
}
