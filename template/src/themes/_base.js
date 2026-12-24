// Shared by every style: the type scale, letter-spacing, timing and springs.
// A style file imports these and may override any of them.

export const type = {
  eyebrow: '1.1cqw',
  body: '2.1cqw',
  label: '1.2cqw',
  rowLabel: '1.6cqw',
  metric: '2.1cqw',
  delta: '1.3cqw',
  h2: '4cqw',
  chapter: '5.5cqw',
  statement: '7cqw',
  display: '8cqw',
  hero: '13cqw',
  stat: '6.5cqw',
}

export const track = {
  eyebrow: '0.32em',
  label: '0.18em',
}

export const ease = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
  soft: [0.4, 0, 0.2, 1],
  // Gathers speed all the way down, as something dropped does. Only for a landing.
  fall: [0.55, 0, 0.85, 0.4],
}

export const dur = {
  fast: 0.5,
  base: 0.8,
  slow: 1.2,
  draw: 1.1,
  count: 1.6,
}

export const spring = {
  gentle: { type: 'spring', stiffness: 90, damping: 18, mass: 1 },
  pop: { type: 'spring', stiffness: 260, damping: 20 },
}

// How heavy a thing is decides how it moves: heavy things prepare longer, travel slower,
// give less and take longer to come to rest. Seconds, frame pixels, and `give` as a share
// of the object's size.
export const weight = {
  light: { wind: 0.1, travel: 0.3, settle: 0.24, lift: 20, give: 0.07 },
  medium: { wind: 0.15, travel: 0.4, settle: 0.36, lift: 34, give: 0.05 },
  heavy: { wind: 0.22, travel: 0.5, settle: 0.52, lift: 48, give: 0.035 },
}

export const transparent = 'rgba(0,0,0,0)'

// ---------- your own style ----------

const rgb = (hex) => {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16))
}
const toHex = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
const luminance = (hex) => {
  const [r, g, b] = rgb(hex).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// Blend two hex colours: mix(a, b, 0.25) is a quarter of the way from a to b.
export const mix = (a, b, p) => toHex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * p))
export const alpha = (hex, a) => `rgba(${rgb(hex).join(', ')}, ${a})`
// WCAG contrast ratio between two hex colours: 4.5 for text, 3 for large type.
export const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

// Build a whole style from a handful of choices. Everything not given is derived:
//
//   paper   the page colour          accent  the one loud colour
//   ink     the text colour          good / bad   after / before, fix / problem
//
// Colours are 6-digit hex. `overrides` replaces any derived token group, e.g.
// { bg: { title: '#102030' } }.
export function defineTheme({
  id, name = id, mood = 'custom', fonts = null,
  paper, ink, accent, good = '#3f9277', bad = '#d0583f',
  font = {}, radius = 8, glow = 'none', overrides = {},
}) {
  const dark = luminance(paper) < luminance(ink)
  // Pull a colour toward the ink until it is readable on paper.
  const readable = (c, min = 3) => {
    let out = c
    for (let n = 0; n < 12 && contrast(out, paper) < min; n += 1) out = mix(out, ink, 0.12)
    return out
  }
  const accentCard = dark ? mix(paper, accent, 0.32) : accent
  const onDark = contrast(paper, accentCard) >= contrast(ink, accentCard) ? paper : ink
  // Deepen a card colour until the text on it is readable.
  const card = (c) => {
    let out = c
    for (let n = 0; n < 12 && contrast(onDark, out) < 4.5; n += 1) out = mix(out, onDark === paper ? ink : paper, 0.1)
    return out
  }
  const title = card(accentCard)
  const alt = card(dark ? mix(paper, good, 0.32) : good)
  // Quiet text on the cards: a solid colour tinted toward the card, as far as it stays
  // readable on both cards. Never the light text at reduced opacity, which reads washed out.
  let onDarkMuted = onDark
  for (let k = 0.05; k <= 0.4; k += 0.05) {
    const c = mix(onDark, title, k)
    if (Math.min(contrast(c, title), contrast(c, alt)) < 4.5) break
    onDarkMuted = c
  }

  const derived = {
    bg: { primary: paper, title, alt, code: alpha(ink, 0.06) },
    text: { primary: ink, muted: mix(ink, paper, 0.38), eyebrow: readable(accent), onDark, onDarkMuted },
    border: mix(ink, paper, 0.3),
    line: mix(ink, paper, 0.84),
    radius,
    glow,
    skeleton: { base: alpha(ink, 0.1), shine: alpha(accent, 0.3) },
    data: {
      beforeBar: bad, beforeNum: readable(bad), afterBar: good, afterNum: readable(good),
      peach: mix(bad, paper, 0.62), mint: mix(good, paper, 0.62),
    },
    flash: { good: alpha(good, 0.32), bad: alpha(bad, 0.32), none: transparent },
    font: {
      display: 'system-ui, sans-serif', displayWeight: 700,
      body: 'system-ui, sans-serif', mono: 'ui-monospace, Menlo, monospace', ...font,
    },
    type,
    track,
  }
  const tokens = { ...derived }
  for (const [key, value] of Object.entries(overrides)) {
    tokens[key] = value && typeof value === 'object' ? { ...derived[key], ...value } : value
  }
  return { meta: { id, name, mood, fonts }, tokens, ease, dur, spring, weight }
}
