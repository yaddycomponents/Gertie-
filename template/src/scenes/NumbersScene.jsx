import { motion } from 'framer-motion'
import CountUp from '../components/Number'
import Diamond from '../components/Diamond'
import { Flash, Delta } from '../components/Ticker'
import { Kicker, Line } from '../components/Text'
import { tokens } from '../theme'
import { fadeUp, fadeIn, growXFade } from '../motion'

const GRID = 'minmax(200px, 1fr) 160px 40px 178px 120px'

// Illustrative numbers for a made-up app. Replace with your own measurements.
const rows = [
  { label: 'Page load', before: '3.20 s', after: { to: 1.1, decimals: 2, suffix: ' s' }, delta: '−66%' },
  { label: 'Bundle size', before: '4.8 MB', after: { to: 1.2, decimals: 1, suffix: ' MB' }, delta: '−75%' },
  { label: 'Requests at boot', before: '42', after: { to: 16, decimals: 0 }, delta: '−62%' },
  { label: 'Build time', before: '96 s', after: { to: 31, decimals: 0, suffix: ' s' }, delta: '−68%' },
]

function HairLine({ delay }) {
  return (
    <motion.div
      {...growXFade({ delay })}
      style={{ gridColumn: '1 / -1', height: 1, background: tokens.line, transformOrigin: 'center' }}
    />
  )
}

function Cell({ children, color, align = 'center', mono = true, size = tokens.type.metric }) {
  return (
    <div style={{ fontFamily: mono ? tokens.font.mono : tokens.font.body, color, textAlign: align, fontSize: size, fontWeight: mono ? 700 : 400 }}>
      {children}
    </div>
  )
}

function ColumnHead({ children, color }) {
  return (
    <div style={{ textAlign: 'center', fontFamily: tokens.font.mono, fontSize: tokens.type.eyebrow, letterSpacing: tokens.track.label, textTransform: 'uppercase', color }}>
      {children}
    </div>
  )
}

function Row({ row, delay }) {
  const countDelay = delay + 0.15
  return (
    <>
      <motion.div {...fadeUp({ delay, y: 14 })} style={{ display: 'contents' }}>
        <Cell color={tokens.text.primary} align="right" mono={false} size={tokens.type.rowLabel}>{row.label}</Cell>
        <Cell color={tokens.data.beforeNum}>{row.before}</Cell>
        <div style={{ textAlign: 'center', color: tokens.text.muted, fontFamily: tokens.font.mono, fontSize: tokens.type.metric }}>→</div>
        <div style={{ textAlign: 'center' }}>
          <Flash good delay={countDelay} style={{ color: tokens.data.afterNum, fontFamily: tokens.font.mono, fontWeight: 700, fontSize: tokens.type.metric }}>
            <CountUp to={row.after.to} decimals={row.after.decimals} suffix={row.after.suffix || ''} delay={countDelay} duration={1.2} />
          </Flash>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Delta good delay={countDelay + 0.4}>{row.delta}</Delta>
        </div>
      </motion.div>
      <HairLine delay={delay + 0.2} />
    </>
  )
}

export default function NumbersScene() {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2.2cqw' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <Diamond size={9} color={tokens.text.eyebrow} delay={0.3} />
        <Kicker delay={0.2}>Showing numbers · Sample data</Kicker>
        <Diamond size={9} color={tokens.text.eyebrow} delay={0.3} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: GRID, alignItems: 'center', columnGap: 22, rowGap: 16 }}>
        <motion.div {...fadeIn({ delay: 0.5 })} style={{ display: 'contents' }}>
          <div />
          <ColumnHead color={tokens.data.beforeNum}>Before</ColumnHead>
          <div />
          <ColumnHead color={tokens.data.afterNum}>After</ColumnHead>
          <div />
        </motion.div>

        {rows.map((row, i) => (
          <Row key={row.label} row={row} delay={0.8 + i * 0.3} />
        ))}
      </div>

      <Line delay={3.4} size={tokens.type.label} color={tokens.text.muted}>
        Rose is always before. Sage is always after.
      </Line>
    </div>
  )
}
