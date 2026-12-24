import { motion } from 'framer-motion'
import Frame from '../components/Frame'
import { Kicker, Lead } from '../components/Text'
import { tokens } from '../theme'
import { contact, growXFade, jolt } from '../motion'

// The dinosaur's name lands, and the line above it feels the weight.
const NAME = { delay: 1.1, weight: 'heavy', lift: 24 }

export default function TitleScene() {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Frame delay={0.2} color={tokens.text.onDarkMuted} />

      <div style={{ textAlign: 'center', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35em' }}>
        <motion.div {...jolt({ ...NAME, delay: contact(NAME) })}>
          <Kicker delay={0.4} color={tokens.text.onDarkMuted}>A presentation, written as code</Kicker>
        </motion.div>

        <Lead {...NAME} size={tokens.type.display} color={tokens.text.onDark}>Gertie</Lead>

        <motion.div
          {...growXFade({ delay: 1.8 })}
          style={{ width: '33cqw', height: 2, background: tokens.text.onDarkMuted, transformOrigin: 'center', marginTop: '0.5em' }}
        />

        <Kicker delay={2.1} color={tokens.text.onDarkMuted}>Tokens · Presets · Scenes</Kicker>
      </div>
    </div>
  )
}
