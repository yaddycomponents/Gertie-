import { useMoment } from '../engine/clock'
import { tokens } from '../theme'

// The line being spoken, over whichever scene is showing. `start` is the film second the
// scene began on.
export default function Subtitles({ cues, start }) {
  const cue = useMoment((t) => cues.find((c) => start + t >= c.from - 1e-6 && start + t < c.to - 1e-6))
  if (!cue) return null
  return (
    <div data-subtitle data-overlay data-cover-hide style={{ position: 'absolute', left: 0, right: 0, bottom: '3cqh', display: 'grid', placeItems: 'center', zIndex: 60, pointerEvents: 'none' }}>
      <div data-overlay style={{ maxWidth: '86cqw', padding: '0.25em 0.6em 0.3em', borderRadius: '0.25em', background: tokens.bg.title, color: tokens.text.onDark, fontFamily: tokens.font.body, fontWeight: 500, fontSize: 'max(3.4cqmin, 2.3cqh)', lineHeight: 1.25, textAlign: 'center', textWrap: 'balance', whiteSpace: 'pre-line' }}>{cue.text}</div>
    </div>
  )
}
