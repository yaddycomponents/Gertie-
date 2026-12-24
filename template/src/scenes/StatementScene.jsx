import { motion } from 'framer-motion'
import { Kicker, Lead, MaskReveal } from '../components/Text'
import { tokens } from '../theme'
import { contact, jolt } from '../motion'

// The second line is the lead: it lands, and the first line feels it.
const PRESS = { delay: 1.4, weight: 'heavy', lift: 24 }

export default function StatementScene() {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.4cqw', textAlign: 'center' }}>
      <Kicker delay={0.2} color={tokens.text.onDarkMuted}>The whole idea</Kicker>

      <div>
        <motion.div {...jolt({ ...PRESS, delay: contact(PRESS) })}>
          <MaskReveal delay={0.5} size={tokens.type.statement} color={tokens.text.onDark}>Write the scene.</MaskReveal>
        </motion.div>
        <Lead {...PRESS} color={tokens.text.onDark}>Press record.</Lead>
      </div>
    </div>
  )
}
