import { motion } from 'framer-motion'
import Box from '../components/Box'
import Diamond from '../components/Diamond'
import { Kicker, MaskReveal, Line } from '../components/Text'
import { tokens } from '../theme'
import { fadeUp } from '../motion'

const layers = [
  { title: 'Tokens', sub: 'theme.js', note: 'colour · type · timing' },
  { title: 'Presets', sub: 'motion.js', note: 'fadeUp · popIn · growX' },
  { title: 'Scenes', sub: 'scenes/*.jsx', note: 'compose the two' },
]

function Layer({ layer, delay }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <Box w="clamp(150px, 17vw, 240px)" h="clamp(84px, 9vw, 124px)" title={layer.title} sub={layer.sub} delay={delay} />
      <Line delay={delay + 0.25} size={tokens.type.label} color={tokens.text.muted}>{layer.note}</Line>
    </div>
  )
}

function Arrow({ delay }) {
  return (
    <motion.div
      {...fadeUp({ delay, y: 0 })}
      style={{ fontFamily: tokens.font.mono, fontSize: tokens.type.metric, color: tokens.text.muted, alignSelf: 'flex-start', marginTop: 'clamp(28px, 3.2vw, 46px)' }}
    >
      →
    </motion.div>
  )
}

export default function LayersScene() {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.8vw' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Diamond size={8} color={tokens.text.eyebrow} delay={0.3} />
        <Kicker delay={0.2}>How it&apos;s built · Three layers</Kicker>
        <Diamond size={8} color={tokens.text.eyebrow} delay={0.3} />
      </div>

      <MaskReveal delay={0.4} size={tokens.type.h2}>Decide once, reuse everywhere</MaskReveal>

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'clamp(14px, 2.4vw, 36px)', marginTop: '1vw' }}>
        <Layer layer={layers[0]} delay={1.0} />
        <Arrow delay={1.5} />
        <Layer layer={layers[1]} delay={1.8} />
        <Arrow delay={2.3} />
        <Layer layer={layers[2]} delay={2.6} />
      </div>

      <Line delay={3.6} size={tokens.type.rowLabel}>
        A scene never picks a colour or a curve. It only arranges.
      </Line>
    </div>
  )
}
