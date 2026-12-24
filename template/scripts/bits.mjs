// Adds React Bits components (reactbits.dev) to this film, with their licence.
//
//   npm run bits -- Silk SplitFlapText
//
// Their licence lets you use a component in your own film, paid work included, but not
// share the components themselves: not in a kit, a template or a ported version.

import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'

const HOME = 'src/vendor/react-bits'
const LICENSE = 'https://raw.githubusercontent.com/DavidHDev/react-bits/main/LICENSE.md'
const names = process.argv.slice(2)
const stop = (message) => { console.error(`✗ ${message}`); process.exit(1) }

if (!names.length) stop('Name a component: npm run bits -- Silk   (browse them at https://reactbits.dev)')
const odd = names.find((name) => !/^[A-Za-z0-9]+$/.test(name))
if (odd) stop(`"${odd}" is not a component name. They look like SplitFlapText.`)
if (!existsSync('src/scenes')) stop('Run this inside a Gertie project.')

async function get(url, missing) {
  const response = await fetch(url).catch((error) => stop(`Could not reach ${new URL(url).host}: ${error.message}`))
  if (!response.ok) stop(missing)
  return response
}

const license = await (await get(LICENSE, 'Could not fetch the React Bits licence, so nothing was added.')).text()
const packages = new Set()
for (const name of names) {
  const dir = join(HOME, name)
  if (existsSync(dir)) { console.log(`• ${name} is already in ${dir}; left as it is.`); continue }
  const item = await (await get(`https://reactbits.dev/r/${name}-JS-CSS.json`, `React Bits has no "${name}". Names are case-sensitive: https://reactbits.dev`)).json()
  mkdirSync(dir, { recursive: true })
  for (const file of item.files) writeFileSync(join(dir, basename(file.path)), file.content)
  for (const dependency of item.dependencies ?? []) packages.add(dependency)
  console.log(`✓ ${name} → ${dir}`)
}
mkdirSync(HOME, { recursive: true })
writeFileSync(join(HOME, 'LICENSE.md'), license)

if (packages.size) {
  console.log(`▸ installing ${[...packages].join(', ')}`)
  const { status } = spawnSync('npm', ['install', ...packages], { stdio: 'inherit', shell: process.platform === 'win32' })
  if (status) stop('npm could not install those packages.')
}
