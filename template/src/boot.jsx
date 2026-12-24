// Starts the deck. Loaded by main.jsx once the clock is decided.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { meta, tokens } from './theme'
import { freezeClock, resetClock } from './engine/clock'
import { wait } from './engine/virtual-time'

const root = document.documentElement
root.style.setProperty('--deck-bg', tokens.bg.primary)
root.style.setProperty('--deck-ink', tokens.text.primary)
root.style.setProperty('--deck-font-body', tokens.font.body)

// Load the theme's fonts before the first scene mounts, so opening text never
// reflows. The timeout keeps the deck usable offline, on fallback fonts.
if (meta.fonts) {
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = meta.fonts
  await new Promise((resolve) => {
    link.onload = link.onerror = resolve
    wait(resolve, 3000)
    document.head.append(link)
  })
}

// ?t=3.2 holds every clock-driven scene at that second.
const at = new URLSearchParams(location.search).get('t')
if (at !== null) freezeClock(Number(at))
resetClock()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
