// The taste check: the patterns that make a frame look generated, measured on the page
// itself so `npm run shots` can name them. Run in the browser by page.evaluate().
//
// It reads every visible element's computed colours, gradients, blur and letter-spacing
// in the slide's own pixels. It cannot judge an idea or a layout: passing means none of
// these patterns was found, not that the frame is good.
//
// A part that is meant to break a rule on purpose (a palette swatch, a style showcase)
// carries data-taste-skip, and everything inside it is ignored.

export const findTaste = () => {
  const frame = document.querySelector('[data-frame]')
  const scene = frame.firstElementChild.getBoundingClientRect()
  if (Math.abs(scene.left) > 1 || Math.abs(scene.top) > 1) return []
  const box = frame.getBoundingClientRect()
  const AREA = box.width * box.height

  // Any CSS colour, including color-mix() and oklch(), resolved to sRGB by drawing it.
  const ink = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const seen = new Map()
  const rgba = (css) => {
    if (seen.has(css)) return seen.get(css)
    ink.clearRect(0, 0, 1, 1)
    ink.fillStyle = '#000'
    ink.fillStyle = css
    ink.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = ink.getImageData(0, 0, 1, 1).data
    const out = { r, g, b, a: a / 255 }
    seen.set(css, out)
    return out
  }
  const hsl = ({ r, g, b }) => {
    const [R, G, B] = [r / 255, g / 255, b / 255]
    const max = Math.max(R, G, B)
    const min = Math.min(R, G, B)
    const l = (max + min) / 2
    const d = max - min
    if (!d) return { h: 0, s: 0, l }
    const s = d / (1 - Math.abs(2 * l - 1))
    const h = max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4
    return { h: (h * 60 + 360) % 360, s, l }
  }
  const NAMES = [[15, 'red'], [45, 'orange'], [68, 'yellow'], [100, 'lime'], [160, 'green'], [190, 'teal'], [215, 'cyan'], [250, 'blue'], [290, 'violet'], [335, 'pink'], [361, 'red']]
  const hueName = (h) => NAMES.find(([end]) => h < end)[1]
  const loud = (c) => { const x = hsl(c); return c.a > 0.15 && x.s > 0.45 && x.l > 0.22 && x.l < 0.82 ? x : null }
  const near = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b)) < 28
  const lum = ({ r, g, b }) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
  }
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) }
  const COLOUR = /(rgba?\([^)]*\)|color\([^)]*\)|oklch\([^)]*\)|oklab\([^)]*\)|hsla?\([^)]*\)|#[0-9a-f]{3,8}\b)/gi

  const opacity = (el) => { let o = 1; for (let p = el; p && p !== frame; p = p.parentElement) o *= Number(getComputedStyle(p).opacity); return o }
  const shown = (r) => {
    const w = Math.min(r.right, box.right) - Math.max(r.left, box.left)
    const h = Math.min(r.bottom, box.bottom) - Math.max(r.top, box.top)
    return w > 0 && h > 0 ? w * h : 0
  }
  const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim()
  // The solid colour behind an element: the nearest ancestor with an opaque background.
  const behind = (el) => {
    for (let p = el; p; p = p.parentElement) {
      const s = getComputedStyle(p)
      if (s.backgroundImage !== 'none' && p !== el) return null
      const c = rgba(s.backgroundColor)
      if (c.a > 0.9) return c
      if (p === frame) return null
    }
    return null
  }

  const hues = [] // { h, weight }
  const addHue = (h, weight) => {
    const hit = hues.find((x) => near(x.h, h))
    if (hit) hit.weight += weight
    else hues.push({ h, weight })
  }
  const glows = [] // hues of large soft radial glows
  let glass = 0
  const wide = []
  const crushed = []
  const faint = []

  for (const el of frame.querySelectorAll('*')) {
    if (el.closest('[data-taste-skip],[data-bleed],canvas,svg')) continue
    const r = el.getBoundingClientRect()
    const area = shown(r)
    if (!area) continue
    const o = opacity(el)
    if (o < 0.25) continue
    const s = getComputedStyle(el)

    const bg = rgba(s.backgroundColor)
    const loudBg = loud(bg)
    if (loudBg && bg.a > 0.5) addHue(loudBg.h, area)

    if (s.backgroundImage.includes('gradient')) {
      const stops = (s.backgroundImage.match(COLOUR) || []).map(rgba).map(loud).filter(Boolean)
      for (const x of stops) addHue(x.h, (area * 0.5) / stops.length)
      if (s.backgroundImage.includes('radial') && area > AREA * 0.06 && stops.length) {
        for (const x of stops) if (!glows.some((g) => near(g, x.h))) glows.push(x.h)
      }
      const spread = stops.some((a) => stops.some((b) => !near(a.h, b.h)))
      if (spread && area > AREA * 0.06) for (const x of stops) if (!glows.some((g) => near(g, x.h))) glows.push(x.h)
    }

    if (s.backdropFilter.includes('blur') && area > AREA * 0.03) glass += 1

    const text = ownText(el)
    if (!text) continue
    const size = parseFloat(s.fontSize)
    const track = s.letterSpacing === 'normal' ? 0 : parseFloat(s.letterSpacing) / size
    const c = rgba(s.color)
    const loudText = loud(c)
    if (loudText && size >= 40) addHue(loudText.h, area * 0.6)
    if (track > 0.28 && (text.length > 48 || size > 30)) wide.push(text)
    if (size >= 56 && track < -0.045) crushed.push(text)
    const under = behind(el)
    if (under && c.a > 0.9 && contrast(c, under) < (size >= 32 ? 3 : 4)) faint.push(`"${text.slice(0, 28)}" ${contrast(c, under).toFixed(1)}:1`)
  }

  const notes = []
  const accents = hues.filter((x) => x.weight > AREA * 0.004).sort((a, b) => b.weight - a.weight)
  if (accents.length > 3) notes.push(`${accents.length} loud colours compete (${accents.map((x) => hueName(x.h)).join(', ')}): keep one accent plus the before/after pair`)
  if (glows.length > 1) notes.push(`multi-colour glow behind the scene (${glows.map(hueName).join(', ')}): use one hue, or a flat ground`)
  if (glass) notes.push(`frosted-glass panel${glass > 1 ? `s (${glass})` : ''}: give the panel a solid surface from the style`)
  if (wide.length) notes.push(`wide-spaced text that should read normally: "${wide[0].slice(0, 28)}"`)
  if (crushed.length) notes.push(`headline tracked so tight its letters touch: "${crushed[0].slice(0, 28)}"`)
  if (faint.length) notes.push(`text too faint to read: ${faint.slice(0, 2).join(', ')}`)
  return notes
}
