// Reads an .srt file. With a recording, its times are the recording's own seconds; the cues
// come out in film seconds.

import { heard, heardUntil } from './voice'

const seconds = (stamp) => stamp.trim().replace(',', '.').split(':').reduce((sum, part) => sum * 60 + Number(part), 0)

export function readSrt(text) {
  return (text ?? '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim().split(/\n\s*\n/).flatMap((block) => {
    const lines = block.split('\n')
    const n = lines.findIndex((line) => line.includes('-->'))
    if (n < 0) return []
    const [from, to] = lines[n].split('-->').map((part) => seconds(part.trim().split(/\s+/)[0]))
    const words = lines.slice(n + 1).join('\n').replace(/<[^>]+>/g, '').trim()
    return words && to > from ? [{ from: heard(from), to: heardUntil(to), text: words }] : []
  })
}
