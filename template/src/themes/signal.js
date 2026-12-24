// Signal — a light briefing room. Ivory paper, a periwinkle accent, and verdict
// hues that mean something: coral is blocked, sage is clear.
// Suits decision briefings, analyses and plans where diagrams carry the data.

import { type, track, ease as baseEase, dur, spring, weight, transparent } from './_base.js'

export { dur, spring, weight }
export const ease = { ...baseEase, out: [0.16, 1, 0.3, 1] }

export const meta = {
  id: 'signal',
  name: 'Signal',
  mood: 'light briefing — ivory paper, periwinkle accent, coral and sage verdicts',
  fonts: 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap',
}

export const tokens = {
  bg: {
    primary: '#FBF7F2',
    title: '#5F58AE',
    alt: '#3E7A5C',
    code: '#F3ECE3',
  },
  text: {
    primary: '#3E3733',
    muted: '#7C716A',
    eyebrow: '#5F58AE',
    onDark: '#FBF7F2',
    onDarkMuted: '#eae6eb', // solid, tinted toward the card: never see-through text on colour
  },
  border: '#7C716A',
  line: '#E7DBCC',
  radius: 12,
  glow: 'none',

  skeleton: {
    base: 'rgba(62, 55, 51, 0.08)',
    shine: 'rgba(140, 134, 214, 0.25)',
  },

  data: {
    beforeBar: '#E08B7D',
    beforeNum: '#B5654F',
    afterBar: '#6FAE8B',
    afterNum: '#3E7A5C',
    peach: '#FBF1DC',
    mint: '#E7F2EB',
  },

  flash: {
    good: 'rgba(111, 174, 139, 0.35)',
    bad: 'rgba(224, 139, 125, 0.35)',
    none: transparent,
  },

  font: {
    display: "'Fraunces', Georgia, serif",
    displayWeight: 600,
    body: "'Inter', system-ui, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, monospace",
  },

  type,
  track,
}
