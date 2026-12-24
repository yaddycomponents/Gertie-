import { useState } from 'react'
import { motion } from 'framer-motion'
import { tokens } from '../theme'
import { fadeUp, land, maskReveal } from '../motion'

// A small label above a headline. Mono, capitals and wide spacing by default; a style or
// scene that sets its labels otherwise passes `font`, `upper` and `track`.
export function Kicker({ children, delay = 0, color = tokens.text.eyebrow, font = tokens.font.mono, upper = true, track = tokens.track.eyebrow }) {
  return (
    <motion.div
      {...fadeUp({ delay, y: 12 })}
      style={{
        color,
        fontFamily: font,
        letterSpacing: track,
        textTransform: upper ? 'uppercase' : 'none',
        fontSize: tokens.type.eyebrow,
        textIndent: track,
      }}
    >
      {children}
    </motion.div>
  )
}

export function MaskReveal({ children, delay = 0, size = tokens.type.display, color = tokens.text.primary }) {
  // The mask only clips while the line rises into it; once it has landed the mask opens,
  // so a glow or shadow on the headline is not cut into a box.
  const [landed, setLanded] = useState(false)
  return (
    // The size sits on the mask, so its padding is in the headline's own em and tall
    // enough for descenders; the negative margin gives the extra room back to the layout.
    <span style={{ display: 'block', overflow: landed ? 'visible' : 'hidden', fontSize: size, padding: '0.06em 0.04em 0.2em', marginBottom: '-0.14em' }}>
      <motion.span
        {...maskReveal({ delay })}
        onAnimationComplete={() => setLanded(true)}
        style={{ display: 'block', fontFamily: tokens.font.display, fontWeight: tokens.font.displayWeight, lineHeight: 1.02, color, textShadow: tokens.glow }}
      >
        {children}
      </motion.span>
    </span>
  )
}

// The scene's lead, in type: the one line that lands. Heavier words fall further, move
// slower and give less.
export function Lead({ children, delay = 0, weight = 'heavy', lift, size = tokens.type.statement, color = tokens.text.primary }) {
  return (
    <motion.div
      {...land({ delay, weight, lift })}
      style={{ fontFamily: tokens.font.display, fontWeight: tokens.font.displayWeight, fontSize: size, lineHeight: 1.12, color, textShadow: tokens.glow }}
    >
      {children}
    </motion.div>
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
