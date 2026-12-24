// Storybook — a tale told at night. Navy hall, candle-gold lettering, parchment
// ink, engraved capitals.
// Suits narrative demos, origin stories and keynote openers.

import { type, track, ease, dur, spring, weight, transparent } from './_base.js'

export { ease, dur, spring, weight }

export const meta = {
  id: 'storybook',
  name: 'Storybook',
  mood: 'a tale at night — navy and candle gold, engraved capitals',
  fonts: 'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700;800&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;600&display=swap',
}

export const tokens = {
  bg: {
    primary: '#0A0C18',
    title: '#11142A',
    alt: '#1A1E38',
    code: 'rgba(243, 234, 210, 0.06)',
  },
  text: {
    primary: '#F3EAD2',
    muted: '#A9A28D',
    eyebrow: '#D4AF37',
    onDark: '#F1D27A',
    onDarkMuted: '#97865a', // solid, tinted toward the card: never see-through text on colour
  },
  border: '#D4AF37',
  line: 'rgba(212, 175, 55, 0.25)',
  radius: 14,
  glow: '0 0 40px rgba(212, 175, 55, 0.25)',

  skeleton: {
    base: 'rgba(243, 234, 210, 0.08)',
    shine: 'rgba(212, 175, 55, 0.25)',
  },

  data: {
    beforeBar: '#E0605A',
    beforeNum: '#EC8D88',
    afterBar: '#5FBF8A',
    afterNum: '#8AD3A8',
    peach: '#F1D27A',
    mint: '#5FBF8A',
  },

  flash: {
    good: 'rgba(95, 191, 138, 0.28)',
    bad: 'rgba(224, 96, 90, 0.28)',
    none: transparent,
  },

  font: {
    display: "'Cinzel', Georgia, serif",
    displayWeight: 700,
    body: "'Cormorant Garamond', Georgia, serif",
    mono: "'JetBrains Mono', ui-monospace, monospace",
  },

  // Cormorant runs small: one step up keeps body copy readable.
  type: {
    ...type,
    body: '2.4cqw',
    rowLabel: '1.9cqw',
    label: '1.4cqw',
  },
  track,
}
