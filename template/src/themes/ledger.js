// Ledger — warm editorial. Cream paper, dusty rose and sage, a storybook serif.
// Suits release stories, retrospectives and anything told as before → after.

import { type, track, ease, dur, spring, weight, transparent } from './_base.js'

export { ease, dur, spring, weight }

export const meta = {
  id: 'ledger',
  name: 'Ledger',
  mood: 'warm editorial — cream paper, dusty rose and sage, storybook serif',
  fonts: 'https://fonts.googleapis.com/css2?family=Yeseva+One&family=Josefin+Sans:ital,wght@0,300;0,400;0,500;0,600;1,400&family=Space+Mono:wght@400;700&display=swap',
}

export const tokens = {
  bg: {
    primary: '#f4e7d6',
    title: '#844a59',
    alt: '#43625e',
    code: 'rgba(94, 59, 70, 0.06)',
  },
  text: {
    primary: '#5e3b46',
    muted: '#825c68',
    eyebrow: '#8e5666',
    onDark: '#f6ead9',
    onDarkMuted: '#e5d2c6', // solid, tinted toward the card: never see-through text on colour
  },
  border: '#6b4a55',
  line: '#d8b9ab',
  radius: 6,
  glow: 'none',

  skeleton: {
    base: 'rgba(94, 59, 70, 0.12)',
    shine: 'rgba(217, 140, 154, 0.33)',
  },

  data: {
    beforeBar: '#c97a8a',
    beforeNum: '#a8536a',
    afterBar: '#8aa9a6',
    afterNum: '#425f5a',
    peach: '#e8b9a0',
    mint: '#cdd8c4',
  },

  flash: {
    good: 'rgba(91, 125, 119, 0.42)',
    bad: 'rgba(168, 83, 106, 0.38)',
    none: transparent,
  },

  font: {
    display: "'Yeseva One', Georgia, serif",
    displayWeight: 400,
    body: "'Josefin Sans', system-ui, sans-serif",
    mono: "'Space Mono', ui-monospace, monospace",
  },

  type,
  track,
}
