import Glyph from '../components/Glyph'
import Diamond from '../components/Diamond'
import { Kicker, MaskReveal, Line } from '../components/Text'
import { tokens } from '../theme'

const names = ['speed', 'layers', 'split', 'merge', 'doc', 'check']

export default function GlyphsScene() {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.8vw' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Diamond size={8} color={tokens.text.eyebrow} delay={0.3} />
        <Kicker delay={0.2}>Building blocks · Glyphs</Kicker>
        <Diamond size={8} color={tokens.text.eyebrow} delay={0.3} />
      </div>

      <MaskReveal delay={0.4} size={tokens.type.h2}>Lines that draw themselves</MaskReveal>

      <div style={{ display: 'flex', gap: 'clamp(24px, 4.4vw, 68px)', marginTop: '1.4vw' }}>
        {names.map((name, i) => (
          <div key={name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <Glyph name={name} size={64} delay={1.0 + i * 0.3} />
            <Kicker delay={1.3 + i * 0.3} color={tokens.text.muted}>{name}</Kicker>
          </div>
        ))}
      </div>

      <Line delay={3.6} size={tokens.type.rowLabel}>
        Simple shapes, one stroke at a time — no image files.
      </Line>
    </div>
  )
}
