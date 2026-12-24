// Neon — light on black. Thin cyan line work with a stacked glow, and one orange
// accent held back for the single thing that matters in a frame.
// Suits architecture explainers and system walkthroughs.

import { type, track, ease, dur, spring, weight, transparent } from './_base.js'

export { ease, dur, spring, weight }

export const meta = {
  id: 'neon',
  name: 'Neon',
  mood: 'light on black — glowing cyan line work, one reserved orange accent',
  fonts: 'https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap',
}

export const tokens = {
  bg: {
    primary: '#05070A',
    title: '#0B1622',
    alt: '#071A1F',
    code: 'rgba(0, 229, 255, 0.05)',
  },
  text: {
    primary: '#EAFBFF',
    muted: '#6E93A2',
    eyebrow: '#00E5FF',
    onDark: '#EAFBFF',
    onDarkMuted: 'rgba(201, 232, 240, 0.7)',
  },
  border: '#1E6F86',
  line: '#123047',
  radius: 10,
  // Stack several shadows: a single soft one reads as blur, not light.
  glow: '0 0 4px #7DF9FF, 0 0 10px #00E5FF, 0 0 24px #00E5FF, 0 0 48px #0A4A5C',

  skeleton: {
    base: 'rgba(0, 229, 255, 0.07)',
    shine: 'rgba(125, 249, 255, 0.22)',
  },

  data: {
    beforeBar: '#FF6A1A',
    beforeNum: '#FFB07A',
    afterBar: '#00E5FF',
    afterNum: '#7DF9FF',
    peach: '#FFB07A',
    mint: '#0A4A5C',
  },

  flash: {
    good: 'rgba(0, 229, 255, 0.22)',
    bad: 'rgba(255, 106, 26, 0.25)',
    none: transparent,
  },

  font: {
    display: "'Rajdhani', system-ui, sans-serif",
    displayWeight: 700,
    body: "'Inter', system-ui, sans-serif",
    mono: "'IBM Plex Mono', ui-monospace, monospace",
  },

  type,
  track,
}
