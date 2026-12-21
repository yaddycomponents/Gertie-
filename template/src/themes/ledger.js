// Ledger — warm editorial. Cream paper, dusty rose and sage, a storybook serif.
// Suits release stories, retrospectives and anything told as before → after.

import { type, track, ease, dur, spring, transparent } from './_base.js'

export { ease, dur, spring }

export const meta = {
  id: 'ledger',
  name: 'Ledger',
  mood: 'warm editorial — cream paper, dusty rose and sage, storybook serif',
  fonts: 'https://fonts.googleapis.com/css2?family=Yeseva+One&family=Josefin+Sans:ital,wght@0,300;0,400;0,500;0,600;1,400&family=Space+Mono:wght@400;700&display=swap',
}

export const tokens = {
  bg: {
    primary: '#f4e7d6',
    title: '#d98c9a',
    alt: '#8aa9a6',
    code: 'rgba(94, 59, 70, 0.06)',
  },
  text: {
    primary: '#5e3b46',
    muted: '#8a6470',
    eyebrow: '#a86e7c',
    onDark: '#f6ead9',
    onDarkMuted: 'rgba(246, 234, 217, 0.62)',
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
    afterNum: '#5b7d77',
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
