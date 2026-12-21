import { useSurface } from '../engine/frame'

// A design surface scaled to fill the frame. Children are laid out in plain pixels
// against `width`: a smaller width zooms in, a larger one zooms out.
export default function Surface({ width = 1920, children, style }) {
  const { W, H, scale } = useSurface(width)
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: '0 0', ...style }}>
      {children}
    </div>
  )
}
