import { Kicker, MaskReveal } from '../components/Text'
import { tokens } from '../theme'

export default function StatementScene() {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.4cqw', textAlign: 'center' }}>
      <Kicker delay={0.2} color={tokens.text.onDarkMuted}>The whole idea</Kicker>

      <div>
        <MaskReveal delay={0.5} size={tokens.type.statement} color={tokens.text.onDark}>Write the scene.</MaskReveal>
        <MaskReveal delay={1.3} size={tokens.type.statement} color={tokens.text.onDark}>Press record.</MaskReveal>
      </div>
    </div>
  )
}
