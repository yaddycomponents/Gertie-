// Slate — a dark editor at night. Soft pastel ink on blue-grey slate, monospace
// for anything that is code, a lilac accent.
// Suits engineering stories, code walkthroughs and "how we built it" films.

import { type, track, ease, dur, spring, weight, transparent } from './_base.js'

export { ease, dur, spring, weight }

export const meta = {
  id: 'slate',
  name: 'Slate',
  mood: 'dark editor — pastel ink on blue-grey slate, monospace, lilac accent',
  fonts: 'https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;700&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap',
}

export const tokens = {
  bg: {
    primary: '#1E212B',
    title: '#2E2A4A',
    alt: '#1F3A36',
    code: 'rgba(221, 226, 242, 0.07)',
  },
  text: {
    primary: '#DDE2F2',
    muted: '#9AA2BC',
    eyebrow: '#C2A5F0',
    onDark: '#EEF1FA',
    onDarkMuted: '#9d9db0', // solid, tinted toward the card: never see-through text on colour
  },
  border: '#5A6180',
  line: '#363B4E',
  radius: 8,
  glow: 'none',

  skeleton: {
    base: 'rgba(221, 226, 242, 0.08)',
    shine: 'rgba(194, 165, 240, 0.18)',
  },

  data: {
    beforeBar: '#E58A8E',
    beforeNum: '#F2A3A6',
    afterBar: '#8CCB9B',
    afterNum: '#A9DDB4',
    peach: '#F0B48A',
    mint: '#86CFC4',
  },

  flash: {
    good: 'rgba(140, 203, 155, 0.28)',
    bad: 'rgba(229, 138, 142, 0.28)',
    none: transparent,
  },

  font: {
    display: "'IBM Plex Sans', system-ui, sans-serif",
    displayWeight: 600,
    body: "'IBM Plex Sans', system-ui, sans-serif",
    mono: "'Fira Code', ui-monospace, monospace",
  },

  type,
  track,
}
