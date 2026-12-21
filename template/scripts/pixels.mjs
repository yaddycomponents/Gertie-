// Contrast measured from the screenshot itself: whatever is drawn behind a piece of
// text (a gradient, a swirl, a photo, another card) is what the viewer has to read it
// against, so the check reads the pixels rather than the styles.
import { inflateSync } from 'node:zlib'

// A PNG from the browser, as { width, height, rgb(x, y) }. 8-bit RGB or RGBA only, which
// is what Chromium writes.
export function readPng(buf) {
  let pos = 8
  let width = 0
  let height = 0
  let channels = 4
  const data = []
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos)
    const type = buf.toString('ascii', pos + 4, pos + 8)
    const body = buf.subarray(pos + 8, pos + 8 + len)
    if (type === 'IHDR') {
      width = body.readUInt32BE(0)
      height = body.readUInt32BE(4)
      channels = body[9] === 6 ? 4 : 3
    }
    if (type === 'IDAT') data.push(body)
    pos += 12 + len
  }
  const raw = inflateSync(Buffer.concat(data))
  const stride = width * channels
  const px = Buffer.alloc(height * stride)
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)]
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1))
    for (let x = 0; x < stride; x += 1) {
      const a = x >= channels ? px[y * stride + x - channels] : 0
      const b = y ? px[(y - 1) * stride + x] : 0
      const c = x >= channels && y ? px[(y - 1) * stride + x - channels] : 0
      let v = line[x]
      if (filter === 1) v += a
      else if (filter === 2) v += b
      else if (filter === 3) v += (a + b) >> 1
      else if (filter === 4) { const p = a + b - c; const pa = Math.abs(p - a); const pb = Math.abs(p - b); const pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c }
      px[y * stride + x] = v & 255
    }
  }
  const rgb = (x, y) => {
    const i = (Math.min(height - 1, Math.max(0, y)) * width + Math.min(width - 1, Math.max(0, x))) * channels
    return [px[i], px[i + 1], px[i + 2]]
  }
  return { width, height, rgb }
}

const lum = ([r, g, b]) => {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) }
const parse = (css) => { const m = css.match(/rgba?\(([^)]+)\)/); return m ? m[1].split(/[ ,/]+/).filter(Boolean).map(Number) : null }

// Each piece of text against the pixels just outside its line box. Faint means two or
// more of its four sides fall under 4:1 (3:1 for type of 32px and up).
export function faintText(png, texts) {
  const out = []
  for (const t of texts) {
    const c = parse(t.color)
    if (!c || (c[3] !== undefined && c[3] < 0.9)) continue
    const ink = c.slice(0, 3)
    // Turned text on a solid surface (a sticker) is read against that surface's colour.
    if (t.rotated) {
      const under = t.solid && parse(t.solid)
      if (under && (under[3] === undefined || under[3] > 0.9)) {
        const r = ratio(ink, under.slice(0, 3))
        if (+r.toFixed(1) < (t.size >= 32 ? 3 : 4)) out.push(`"${t.text}" ${r.toFixed(1)}:1`)
      }
      continue
    }
    const pad = Math.max(2, Math.round(t.size * 0.08))
    const step = Math.max(2, Math.round(t.w / 40))
    // Text on a pill, a card or a sticker is read against that surface, so the samples
    // stay inside it.
    const g = t.ground
    const at = (x, y) => png.rgb(
      Math.round(g ? Math.min(g.x + g.w - 2, Math.max(g.x + 1, x)) : x),
      Math.round(g ? Math.min(g.y + g.h - 2, Math.max(g.y + 1, y)) : y),
    )
    // The four sides of the text's line box, judged separately: a rule or a card edge
    // along one side is design; faint on two sides or more is text the viewer loses.
    const sides = [[], [], [], []]
    // The middle of each side only: a rotated sticker or card leaves its corners outside
    // the box the browser reports.
    for (let x = t.x + t.w * 0.2; x <= t.x + t.w * 0.8; x += step) { sides[0].push(at(x, t.y - pad)); sides[1].push(at(x, t.y + t.h + pad)) }
    for (let y = t.y + t.h * 0.25; y <= t.y + t.h * 0.75; y += Math.max(1, Math.round(t.h / 10))) { sides[2].push(at(t.x - pad, y)); sides[3].push(at(t.x + t.w + pad, y)) }
    const median = (list) => { const v = list.map((p) => ratio(ink, p)).sort((a, b) => a - b); return v[Math.floor(v.length / 2)] }
    const scores = sides.filter((x) => x.length).map(median).sort((a, b) => a - b)
    const low = scores[1] ?? scores[0]
    if (+low.toFixed(1) < (t.size >= 32 ? 3 : 4)) out.push(`"${t.text}" ${low.toFixed(1)}:1`)
  }
  return out
}
