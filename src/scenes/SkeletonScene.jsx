import { motion } from 'framer-motion'
import Skeleton from '../components/Skeleton'
import Diamond from '../components/Diamond'
import { Kicker, MaskReveal, Line } from '../components/Text'
import { tokens } from '../theme'
import { popIn } from '../motion'

function Card({ delay }) {
  return (
    <motion.div
      {...popIn({ delay, fromScale: 0.9 })}
      style={{ width: 'clamp(200px, 20vw, 290px)', border: `2px solid ${tokens.line}`, borderRadius: 8, padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Skeleton w={40} h={40} circle delay={delay + 0.2} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
          <Skeleton w="70%" h={11} delay={delay + 0.3} />
          <Skeleton w="45%" h={9} delay={delay + 0.4} />
        </div>
      </div>
      <Skeleton w="100%" h={70} delay={delay + 0.5} />
      <Skeleton w="85%" h={9} delay={delay + 0.6} />
    </motion.div>
  )
}

export default function SkeletonScene() {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.8vw' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Diamond size={8} color={tokens.text.eyebrow} delay={0.3} />
        <Kicker delay={0.2}>Building blocks · Skeleton</Kicker>
        <Diamond size={8} color={tokens.text.eyebrow} delay={0.3} />
      </div>

      <MaskReveal delay={0.4} size={tokens.type.h2}>Show the wait, not a spinner</MaskReveal>

      <div style={{ display: 'flex', gap: 'clamp(16px, 2.6vw, 40px)', marginTop: '1vw' }}>
        <Card delay={1.0} />
        <Card delay={1.3} />
        <Card delay={1.6} />
      </div>

      <Line delay={2.8} size={tokens.type.rowLabel}>
        Placeholders stand in for a product screen without a screenshot.
      </Line>
    </div>
  )
}
