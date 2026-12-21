// The layout check: text that the viewer cannot read whole. Run in the browser by
// page.evaluate(), on the same frame as the taste check.
//
//   cut off     text clipped by a card or panel around it (not by the frame)
//   overlap     two pieces of text drawn over each other
//   orphan      a headline whose last line is one short word
//
// It also returns every visible piece of text with its box and colour, so shots.mjs can
// measure contrast against the pixels actually drawn behind it.
//
// Text inside [data-overlay] is meant to sit over other text and is not compared;
// [data-taste-skip] and [data-bleed] parts are skipped as in the taste check.

export const findLayout = () => {
  const frame = document.querySelector('[data-frame]')
  const scene = frame.firstElementChild.getBoundingClientRect()
  if (Math.abs(scene.left) > 1 || Math.abs(scene.top) > 1) return { notes: [], texts: [], graphics: [] }
  const box = frame.getBoundingClientRect()

  const opacity = (el) => { let o = 1; for (let p = el; p && p !== frame; p = p.parentElement) o *= Number(getComputedStyle(p).opacity); return o }
  const quote = (t) => `"${t.replace(/\s+/g, ' ').trim().slice(0, 28)}"`
  const inFrame = (r) => r.right > box.left && r.left < box.right && r.bottom > box.top && r.top < box.bottom

  // Each element's own text, as the box its glyphs occupy.
  const pieces = []
  for (const el of frame.querySelectorAll('*')) {
    if (el.closest('[data-taste-skip],[data-bleed],svg,canvas')) continue
    const nodes = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim())
    if (!nodes.length) continue
    if (opacity(el) < 0.25 || getComputedStyle(el).visibility === 'hidden') continue
    const range = document.createRange()
    range.setStartBefore(nodes[0])
    range.setEndAfter(nodes.at(-1))
    const rect = range.getBoundingClientRect()
    if (rect.width < 2 || rect.height < 2 || !inFrame(rect)) continue
    const s = getComputedStyle(el)
    const size = parseFloat(s.fontSize)
    // Where the glyphs are: each line box narrowed to about the height of the letters,
    // so a tall line-height around a big headline does not count as overlap.
    // The box of the nearest ancestor that clips, and the nearest one that paints a
    // background: text is only visible inside the first, and is read against the second.
    let clip = null
    let ground = null
    let solid = null
    let rotated = false
    for (let p = el; p && p !== frame; p = p.parentElement) {
      const ps = getComputedStyle(p)
      if (!clip && p !== el && (ps.overflow !== 'visible' || ps.overflowX !== 'visible')) clip = p.getBoundingClientRect()
      if (!ground && (ps.backgroundImage !== 'none' || !/rgba\(0, 0, 0, 0\)|transparent/.test(ps.backgroundColor))) {
        ground = p.getBoundingClientRect()
        if (ps.backgroundImage === 'none') solid = ps.backgroundColor
      }
      // A turned box reports a larger, upright rectangle, so its pixels are not sampled.
      const m = ps.transform.match(/matrix\(([^)]+)\)/)
      if (m && Math.abs(Number(m[1].split(',')[1])) > 0.02) rotated = true
    }
    const ink = [...range.getClientRects()].filter((r) => r.width > 1).map((r) => {
      const h = Math.min(r.height, size * 0.8)
      const top = r.top + (r.height - h) / 2
      const b = { left: r.left, right: r.right, top, bottom: top + h }
      if (clip) { b.left = Math.max(b.left, clip.left); b.right = Math.min(b.right, clip.right); b.top = Math.max(b.top, clip.top); b.bottom = Math.min(b.bottom, clip.bottom) }
      return b
    }).filter((b) => b.right > b.left && b.bottom > b.top)
    pieces.push({ el, nodes, rect, ink, ground, solid, rotated, fade: opacity(el), text: nodes.map((n) => n.textContent).join(''), size, color: s.color, overlay: !!el.closest('[data-overlay]') })
  }

  const notes = []

  // Any CSS colour resolved to sRGB by drawing it, and its saturation and lightness.
  const paint = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const rgba = (css) => {
    paint.clearRect(0, 0, 1, 1)
    paint.fillStyle = '#000'
    paint.fillStyle = css
    paint.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = paint.getImageData(0, 0, 1, 1).data
    return { r, g, b, a: a / 255 }
  }
  const sl = ({ r, g, b }) => {
    const [x, y] = [Math.max(r, g, b) / 255, Math.min(r, g, b) / 255]
    const l = (x + y) / 2
    return { s: x === y ? 0 : (x - y) / (1 - Math.abs(2 * l - 1)), l }
  }
  const stage = getComputedStyle(document.querySelector('[data-scene]')).backgroundColor

  // Grey or see-through text on a coloured ground: quiet text there takes the ground's hue.
  const washed = []
  for (const p of pieces) {
    const under = rgba(p.solid ?? (p.ground ? 'transparent' : stage))
    if (under.a < 0.9 || sl(under).s < 0.3 || sl(under).l < 0.12 || sl(under).l > 0.92) continue
    const c = rgba(p.color)
    const ink = sl(c)
    const seeThrough = c.a < 0.85 && ink.l > 0.85
    const grey = c.a > 0.85 && ink.s < 0.08 && ink.l > 0.2 && ink.l < 0.85
    if (seeThrough || grey) washed.push(p.text)
  }
  if (washed.length) notes.push(`grey or see-through text on a coloured ground (use the ground's own hue): ${washed.slice(0, 2).map(quote).join(', ')}`)

  // Too many large type sizes: a frame reads as one scale, three sizes or so.
  const sizes = [...new Set(pieces.filter((p) => p.size >= 24).map((p) => Math.round(p.size / 2) * 2))]
  if (sizes.length > 4) notes.push(`${sizes.length} different large type sizes (${sizes.sort((a, b) => b - a).map((x) => `${x}px`).join(', ')}): keep to the style's scale, about three per frame`)

  // Cut off: the glyphs reach past an ancestor that clips them.
  const cut = []
  for (const p of pieces) {
    for (let a = p.el.parentElement; a && a !== frame; a = a.parentElement) {
      const s = getComputedStyle(a)
      if (s.overflow === 'visible' && s.overflowX === 'visible' && s.overflowY === 'visible') continue
      const r = a.getBoundingClientRect()
      const out = Math.max(r.left - p.rect.left, p.rect.right - r.right, r.top - p.rect.top, p.rect.bottom - r.bottom)
      // A mask reveal clips on purpose while it plays; only a clip that is still
      // hiding text when the shot is taken counts.
      if (out > Math.max(3, p.size * 0.25) && opacity(a) > 0.25) { cut.push(p.text); break }
    }
  }
  if (cut.length) notes.push(`text cut off by the box around it: ${cut.slice(0, 2).map(quote).join(', ')}`)

  // Overlap: two pieces of text whose boxes cover each other.
  const overlaps = []
  const solo = pieces.filter((p) => !p.overlay)
  for (let i = 0; i < solo.length; i += 1) {
    for (let j = i + 1; j < solo.length; j += 1) {
      let hit = false
      for (const a of solo[i].ink) {
        for (const b of solo[j].ink) {
          const w = Math.min(a.right, b.right) - Math.max(a.left, b.left)
          const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
          const smaller = Math.min((a.right - a.left) * (a.bottom - a.top), (b.right - b.left) * (b.bottom - b.top))
          if (w > 0 && h > 0 && w * h > smaller * 0.2) hit = true
        }
      }
      if (hit) overlaps.push(`${quote(solo[i].text)} and ${quote(solo[j].text)}`)
    }
  }
  if (overlaps.length) notes.push(`text drawn over other text: ${overlaps.slice(0, 3).join('; ')}`)

  // Orphan: a headline that ends on a line holding one short word.
  const orphans = []
  for (const p of pieces) {
    if (p.size < 40 || p.nodes.length !== 1) continue
    const node = p.nodes[0]
    const words = [...node.textContent.matchAll(/\S+/g)]
    if (words.length < 3) continue
    const top = (m) => {
      const r = document.createRange()
      r.setStart(node, m.index)
      r.setEnd(node, m.index + m[0].length)
      return Math.round(r.getBoundingClientRect().top)
    }
    const last = top(words.at(-1))
    if (top(words.at(-2)) < last - p.size * 0.5 && words.at(-1)[0].length <= 7) orphans.push(p.text)
  }
  if (orphans.length) notes.push(`headline ends on one short word alone on its line: ${orphans.slice(0, 2).map(quote).join(', ')}`)

  // Graphics drawn as pixels (3D canvases, shaders, SVG art) are invisible to the colour
  // checks that read styles, so shots.mjs counts their hues from the screenshot.
  const graphics = [...frame.querySelectorAll('canvas, svg')]
    .filter((el) => !el.closest('[data-taste-skip]') && !el.parentElement.closest('svg') && opacity(el) > 0.25)
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width * r.height > box.width * box.height * 0.015)
    .map((r) => ({ x: Math.max(0, r.left - box.left), y: Math.max(0, r.top - box.top), w: Math.min(r.width, box.width), h: Math.min(r.height, box.height) }))

  const texts = pieces.map((p) => ({
    text: p.text.trim().slice(0, 28),
    x: p.rect.left - box.left, y: p.rect.top - box.top, w: p.rect.width, h: p.rect.height,
    size: p.size, color: p.color,
    ground: p.ground && { x: p.ground.left - box.left, y: p.ground.top - box.top, w: p.ground.width, h: p.ground.height },
    solid: p.solid, rotated: p.rotated, fade: p.fade,
  }))
  return { notes, texts, graphics }
}
