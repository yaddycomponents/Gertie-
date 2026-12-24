// Recap — a loud year-in-review. Deep violet ground, wide display type, and a
// yellow that lands on the number you want remembered.
// Suits recaps, milestones, launches and anything meant to be shared.

import { type, track, ease, dur, spring, weight, transparent } from './_base.js'

export { ease, dur, spring, weight }

export const meta = {
  id: 'recap',
  name: 'Recap',
  mood: 'loud year-in-review — deep violet, wide display type, yellow for the number',
  fonts: 'https://fonts.googleapis.com/css2?family=Unbounded:wght@500;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap',
}

export const tokens = {
  bg: {
    primary: '#1A0B3B',
    title: '#5B2BFF',
    alt: '#C2187F',
    code: 'rgba(255, 246, 233, 0.08)',
  },
  text: {
    primary: '#FFF6E9',
    muted: '#B9AEC9',
    eyebrow: '#FFE14D',
    onDark: '#FFF6E9',
    onDarkMuted: '#efe2eb', // solid, tinted toward the card: never see-through text on colour
  },
  border: '#8E73FF',
  line: '#3A2470',
  radius: 14,
  glow: 'none',

  skeleton: {
    base: 'rgba(255, 246, 233, 0.09)',
    shine: 'rgba(255, 79, 216, 0.3)',
  },

  data: {
    beforeBar: '#8E73FF',
    beforeNum: '#B9A8FF',
    afterBar: '#FFE14D',
    afterNum: '#FFE14D',
    peach: '#FF4FD8',
    mint: '#8E73FF',
  },

  flash: {
    good: 'rgba(255, 225, 77, 0.3)',
    bad: 'rgba(255, 79, 216, 0.3)',
    none: transparent,
  },

  font: {
    display: "'Unbounded', system-ui, sans-serif",
    displayWeight: 800,
    body: "'Inter', system-ui, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, monospace",
  },

  // Unbounded is very wide: one step down keeps headlines on one line.
  type: {
    ...type,
    h2: '3.2cqw',
    chapter: '4.6cqw',
    statement: '5.6cqw',
    display: '6.4cqw',
  },
  track,
}
