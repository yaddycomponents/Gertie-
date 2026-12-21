import { motion } from 'framer-motion'
import Frame from '../components/Frame'
import { Kicker, MaskReveal } from '../components/Text'
import { tokens } from '../theme'
import { growXFade } from '../motion'

export default function TitleScene() {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Frame delay={0.2} color={tokens.text.onDarkMuted} />

      <div style={{ textAlign: 'center', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35em' }}>
        <Kicker delay={1.1} color={tokens.text.onDarkMuted}>A presentation, written as code</Kicker>

        <MaskReveal delay={0.6} size={tokens.type.display} color={tokens.text.onDark}>Motion Deck</MaskReveal>

        <motion.div
          {...growXFade({ delay: 1.4 })}
          style={{ width: 'min(38vw, 460px)', height: 2, background: tokens.text.onDarkMuted, transformOrigin: 'center', marginTop: '0.5em' }}
        />

        <Kicker delay={1.7} color={tokens.text.onDarkMuted}>Tokens · Presets · Scenes</Kicker>
      </div>
    </div>
  )
}
