// Builds the deck and opens it with its clock stopped, ready to be stepped frame by
// frame. Shared by the recorder and the screenshot tool.
//
// Browser: npx playwright install chromium

import { build, preview } from 'vite'
import { chromium } from 'playwright'
import { setTimeout as sleep } from 'node:timers/promises'

// 3D scenes are drawn on the graphics card where there is one, which is much quicker.
// GPU=0 turns it off, GPU=1 forces it on (it is off by default on Linux servers).
const gpu = (process.env.GPU ?? (process.platform === 'linux' ? '0' : '1')) === '1'

export async function openFilm(params = {}) {
  await build({ logLevel: 'warn' })
  const server = await preview({ preview: { port: 4173, strictPort: false } })
  const url = `${server.resolvedUrls.local[0]}?${new URLSearchParams({ render: '', clean: '', ...params })}`
  const browsers = []

  // A browser each, so pages do not queue for one graphics process. `scale` is how many
  // pixels are drawn for each pixel of the frame.
  async function newPage(scale = 1) {
    const browser = await chromium.launch({ args: [...(gpu ? ['--use-gl=angle', '--ignore-gpu-blocklist'] : []), '--disable-partial-raster'] })
    browsers.push(browser)
    const page = await (await browser.newContext({ deviceScaleFactor: scale })).newPage()
    const errors = []
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto(url, { waitUntil: 'load', timeout: 60000 })
    // Asked from here because the page's own timers are stopped.
    for (let n = 0; !(await page.evaluate(() => Boolean(window.__gertie?.player))); n += 1) {
      if (n > 200) throw new Error(`the deck did not start${errors.length ? `: ${errors.join(' | ')}` : ''}`)
      await sleep(100)
    }
    const film = await page.evaluate(() => {
      const { frame, fps, total, music, voice, subtitles, ids, starts, cues } = window.__gertie
      return { frame, fps, total, music, voice, subtitles, ids, starts, cues: cues() }
    })
    await page.setViewportSize(film.frame)
    await page.evaluate(() => window.__gertie.player.ready())
    return { page, film, errors }
  }

  return {
    newPage,
    async close() {
      await Promise.all(browsers.map((b) => b.close()))
      await server.httpServer.close()
    },
  }
}
