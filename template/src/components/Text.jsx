import { motion } from 'framer-motion'
import { tokens } from '../theme'
import { fadeUp, maskReveal } from '../motion'

export function Kicker({ children, delay = 0, color = tokens.text.eyebrow }) {
  return (
    <motion.div
      {...fadeUp({ delay, y: 12 })}
      style={{
        color,
        fontFamily: tokens.font.mono,
        letterSpacing: tokens.track.eyebrow,
        textTransform: 'uppercase',
        fontSize: tokens.type.eyebrow,
        textIndent: tokens.track.eyebrow,
      }}
    >
      {children}
    </motion.div>
  )
}

export function MaskReveal({ children, delay = 0, size = tokens.type.display, color = tokens.text.primary }) {
  return (
    // The size sits on the mask, so its padding is in the headline's own em and tall
    // enough for descenders; the negative margin gives the extra room back to the layout.
    <span style={{ display: 'block', overflow: 'hidden', fontSize: size, padding: '0.06em 0.04em 0.2em', marginBottom: '-0.14em' }}>
      <motion.span
        {...maskReveal({ delay })}
        style={{ display: 'block', fontFamily: tokens.font.display, fontWeight: tokens.font.displayWeight, lineHeight: 1.02, color, textShadow: tokens.glow }}
      >
        {children}
      </motion.span>
    </span>
  )
}

export function Line({ children, delay = 0, size = tokens.type.body, color = tokens.text.primary, weight = 400 }) {
  return (
    <motion.div
      {...fadeUp({ delay })}
      style={{ fontFamily: tokens.font.body, fontWeight: weight, fontSize: size, color, lineHeight: 1.4 }}
    >
      {children}
    </motion.div>
  )
}
