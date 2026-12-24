// Broadsheet — a newspaper page. Newsprint, black ink, hairline rules, square
// corners, a yellow highlighter and one red editor's mark.
// Suits live talks, deep dives and anything argued like an article.

import { type, track, ease, dur, spring, weight, transparent } from './_base.js'

export { ease, dur, spring, weight }

export const meta = {
  id: 'broadsheet',
  name: 'Broadsheet',
  mood: 'newspaper — newsprint and black ink, yellow highlighter, one red mark',
  fonts: 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&family=IBM+Plex+Mono:wght@400;500;600&display=swap',
}

export const tokens = {
  bg: {
    primary: '#F6F1E7',
    title: '#121212',
    alt: '#B3261E',
    code: '#EEE7D8',
  },
  text: {
    primary: '#121212',
    muted: '#6B6559',
    eyebrow: '#B3261E',
    onDark: '#F6F1E7',
    onDarkMuted: '#dbd6cd', // solid, tinted toward the card: never see-through text on colour
  },
  border: '#121212',
  line: '#CFC6B4',
  radius: 0,
  glow: 'none',

  skeleton: {
    base: 'rgba(18, 18, 18, 0.08)',
    shine: 'rgba(255, 230, 128, 0.6)',
  },

  data: {
    beforeBar: '#B3261E',
    beforeNum: '#B3261E',
    afterBar: '#121212',
    afterNum: '#121212',
    peach: '#F6DCD8',
    mint: '#EEE7D8',
  },

  // "Good" is the highlighter pen.
  flash: {
    good: 'rgba(255, 230, 128, 0.9)',
    bad: 'rgba(246, 220, 216, 0.9)',
    none: transparent,
  },

  font: {
    display: "'Playfair Display', Georgia, serif",
    displayWeight: 800,
    body: "'Source Serif 4', Georgia, serif",
    mono: "'IBM Plex Mono', ui-monospace, monospace",
  },

  type,
  track,
}
