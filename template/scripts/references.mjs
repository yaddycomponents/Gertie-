// Tools for the reference board (see the skill's references/research.md). Everything
// lands in references/, which git ignores: references are study material, not the film.
//
//   npm run ref -- frames <video> [seconds between frames]   stills from a video
//   npm run ref -- board                                      tile every image into references/board.jpg
//   npm run ref -- swatch <image> [w:h:x:y]                   the main colours of an image, or of one region
//   npm run ref -- compare <ours> <reference>                 the two side by side at one height → references/compare-<ours>.jpg
import { spawnSync } from 'node:child_process'
import { mkdirSync, readdirSync } from 'node:fs'
import { basename, extname, join } from 'node:path'
import ffmpegStatic from 'ffmpeg-static'

const DIR = 'references'
const [cmd, a, b] = process.argv.slice(2)
const ff = (args, opts = {}) => spawnSync(ffmpegStatic, ['-y', '-loglevel', 'error', ...args], opts)
const images = () => readdirSync(DIR).filter((f) => /\.(jpe?g|png|webp)$/i.test(f) && !f.startsWith('board')).sort()
mkdirSync(DIR, { recursive: true })

if (cmd === 'frames') {
  if (!a) throw new Error('Give a video: npm run ref -- frames path/to/film.mp4 2')
  const every = Number(b ?? 2)
  const name = basename(a, extname(a)).replace(/[^\w-]+/g, '-')
  const r = ff(['-i', a, '-vf', `fps=1/${every},scale=1280:-2`, '-q:v', '3', join(DIR, `${name}-%03d.jpg`)])
  if (r.status !== 0) process.exit(1)
  console.log(`✓ ${readdirSync(DIR).filter((f) => f.startsWith(`${name}-`)).length} frames, one every ${every} s → ${DIR}/${name}-NNN.jpg`)
} else if (cmd === 'board') {
  const list = images()
  if (!list.length) throw new Error(`No images in ${DIR}/ yet.`)
  // Cells take the shape most of the images have: story frames tile tall, films wide.
  const tall = list.filter((f) => {
    const probe = spawnSync(ffmpegStatic, ['-i', join(DIR, f)], { encoding: 'utf8' }).stderr.match(/, (\d{2,5})x(\d{2,5})/)
    return probe && Number(probe[2]) > Number(probe[1])
  }).length > list.length / 2
  const [cw, ch] = tall ? [216, 384] : [480, 270]
  const cols = Math.min(tall ? 9 : 5, list.length)
  const rows = Math.ceil(list.length / cols)
  const inputs = list.flatMap((f) => ['-i', join(DIR, f)])
  const scaled = list.map((_, i) => `[${i}]scale=${cw}:${ch}:force_original_aspect_ratio=decrease,pad=${cw}:${ch}:(ow-iw)/2:(oh-ih)/2:color=white[v${i}]`).join(';')
  const pad = Array.from({ length: cols * rows - list.length }, (_, i) => `color=white:s=${cw}x${ch}:d=1[p${i}]`).join(';')
  const all = [...list.map((_, i) => `[v${i}]`), ...Array.from({ length: cols * rows - list.length }, (_, i) => `[p${i}]`)].join('')
  const layout = Array.from({ length: cols * rows }, (_, i) => `${(i % cols) * (cw + 8)}_${Math.floor(i / cols) * (ch + 8)}`).join('|')
  const graph = `${scaled}${pad ? `;${pad}` : ''};${all}xstack=inputs=${cols * rows}:layout=${layout}:fill=white`
  const r = ff([...inputs, '-filter_complex', graph, '-frames:v', '1', '-q:v', '3', join(DIR, 'board.jpg')])
  if (r.status !== 0) process.exit(1)
  console.log(`✓ ${list.length} images → ${DIR}/board.jpg`)
} else if (cmd === 'swatch') {
  if (!a) throw new Error('Give an image: npm run ref -- swatch references/frame.jpg [w:h:x:y]')
  // Shrink to a 16×9 grid, then group close colours and print the largest groups.
  const vf = `${b ? `crop=${b},` : ''}scale=16:9:flags=area`
  const r = ff(['-i', a, '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 20 })
  if (r.status !== 0) process.exit(1)
  const px = []
  for (let i = 0; i + 2 < r.stdout.length; i += 3) px.push([r.stdout[i], r.stdout[i + 1], r.stdout[i + 2]])
  const groups = []
  for (const p of px) {
    const g = groups.find((x) => Math.hypot(x.c[0] - p[0], x.c[1] - p[1], x.c[2] - p[2]) < 40)
    if (g) { g.n += 1; g.c = g.c.map((v, k) => v + (p[k] - v) / g.n) } else groups.push({ c: p, n: 1 })
  }
  const hex = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
  groups.sort((x, y) => y.n - x.n).slice(0, 6).forEach((g) => console.log(`${hex(g.c)}  ${Math.round((g.n / px.length) * 100)}%`))
} else if (cmd === 'compare') {
  if (!a || !b) throw new Error('Give two images: npm run ref -- compare out/shots/03-list.jpg references/top-songs.png')
  const out = join(DIR, `compare-${basename(a, extname(a))}.jpg`)
  // Same height, a gap between, ours on the left: differences in margin, size and colour
  // show when the eye moves across.
  const r = ff(['-i', a, '-i', b, '-filter_complex', '[0]scale=-2:960[a];[1]scale=-2:960[b];[a]pad=iw+24:ih:0:0:white[ap];[ap][b]hstack', '-q:v', '3', out])
  if (r.status !== 0) process.exit(1)
  console.log(`✓ ours | reference → ${out}`)
} else {
  console.log('npm run ref -- frames <video> [seconds] | board | swatch <image> [w:h:x:y] | compare <ours> <reference>')
}
