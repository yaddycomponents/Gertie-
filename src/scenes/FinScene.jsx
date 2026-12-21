import { motion } from 'framer-motion'
import Glyph from '../components/Glyph'
import Diamond from '../components/Diamond'
import { Kicker, MaskReveal } from '../components/Text'
import { tokens } from '../theme'
import { fadeUp } from '../motion'

const steps = [
  { glyph: 'doc', label: 'src/scenes/MyScene.jsx' },
  { glyph: 'merge', label: 'scenes/index.js' },
  { glyph: 'check', label: 'npm run record' },
]

export default function FinScene() {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.8vw' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Diamond size={8} color={tokens.text.eyebrow} delay={0.3} />
        <Kicker delay={0.2}>Your turn</Kicker>
        <Diamond size={8} color={tokens.text.eyebrow} delay={0.3} />
      </div>

      <MaskReveal delay={0.4} size={tokens.type.h2}>Now add your own</MaskReveal>

      <div style={{ display: 'flex', gap: 'clamp(14px, 2vw, 30px)', marginTop: '1vw' }}>
        {steps.map((step, i) => (
          <motion.div
            key={step.label}
            {...fadeUp({ delay: 1.1 + i * 0.4 })}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0.7em 1.1em', borderRadius: 8, background: tokens.bg.code, fontFamily: tokens.font.mono, fontSize: tokens.type.rowLabel, color: tokens.text.primary }}
          >
            <Glyph name={step.glyph} size={26} delay={1.3 + i * 0.4} />
            {step.label}
          </motion.div>
        ))}
      </div>
    </div>
  )
}
