// ?render hands the clock to the recorder and the screenshot tool. That has to happen
// before Framer Motion and three.js load, so the deck itself is imported afterwards.
if (new URLSearchParams(location.search).has('render')) {
  const { installTime } = await import('./engine/virtual-time')
  installTime()
}
await import('./boot.jsx')
