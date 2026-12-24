#!/usr/bin/env node
// gertie — scaffold a deck project and install the agent skill beside it.
//
//   gertie init <dir> [--style <id>]   create a new deck project
//   gertie styles                      list the built-in styles
//   gertie theme <id> --paper … --ink … --accent …   make your own style (inside a project)
//   gertie theme <id>                  print an existing style's contrast report
//   gertie skill [dir]                 install or refresh the skill in a project

import { cp, mkdir, readdir, readFile, rename, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = dirname(fileURLToPath(import.meta.url))
const TEMPLATE = join(ROOT, 'template')
const SKILL = join(ROOT, 'plugin', 'skills', 'gertie')
const SKILL_DEST = join('.claude', 'skills', 'gertie')

// Never copied into a new project, even when present in a development checkout.
const SKIP = new Set(['node_modules', 'dist', 'frames', 'out'])

const fail = (message) => {
  console.error(`✗ ${message}`)
  process.exit(1)
}

// Inside a project, its own styles (including ones you made); otherwise the built-in ones.
async function listStyles(dir = join(TEMPLATE, 'src', 'themes')) {
  const files = (await readdir(dir)).filter((f) => f.endsWith('.js') && !f.startsWith('_')).sort()
  return Promise.all(files.map(async (file) => {
    const { meta } = await import(pathToFileURL(join(dir, file)).href)
    return { id: file.replace(/\.js$/, ''), name: meta?.name ?? file, mood: meta?.mood ?? '' }
  }))
}

async function installSkill(projectDir) {
  const dest = join(projectDir, SKILL_DEST)
  await mkdir(dirname(dest), { recursive: true })
  await cp(SKILL, dest, { recursive: true, force: true })
  return dest
}

async function init(target, styleId) {
  if (!target) fail('Give a folder name: gertie init my-deck')
  const dir = resolve(target)
  if (existsSync(dir) && (await readdir(dir)).length > 0) fail(`${dir} already exists and is not empty.`)

  const styles = await listStyles()
  const style = styleId ?? 'ledger'
  if (!styles.some((s) => s.id === style)) {
    fail(`Unknown style "${style}". Available: ${styles.map((s) => s.id).join(', ')}`)
  }

  await cp(TEMPLATE, dir, { recursive: true, filter: (src) => !SKIP.has(basename(src)) })

  // npm drops .gitignore from published packages, so the template stores it without the dot.
  await rename(join(dir, 'gitignore'), join(dir, '.gitignore'))

  const pkgPath = join(dir, 'package.json')
  const pkg = JSON.parse(await readFile(pkgPath, 'utf8'))
  pkg.name = basename(dir).toLowerCase().replace(/[^a-z0-9-_.]+/g, '-').replace(/^[-_.]+|[-_.]+$/g, '') || 'my-deck'
  await writeFile(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`)

  await writeFile(
    join(dir, 'src', 'theme.js'),
    `// The active style. Point this at another file in ./themes to restyle the whole deck.\nexport * from './themes/${style}.js'\n`,
  )

  await installSkill(dir)

  // Version history from the first minute, so an earlier pass of the film can be brought
  // back. Skipped when git is missing or the folder already sits inside a repository.
  const git = (...args) => spawnSync('git', args, { cwd: dir, stdio: 'ignore' })
  const inside = git('rev-parse', '--is-inside-work-tree').status === 0
  const versioned = !inside && git('init', '-q').status === 0
    && git('add', '-A').status === 0
    && git('-c', 'user.name=gertie', '-c', 'user.email=gertie@localhost', 'commit', '-q', '-m', 'Start from the Gertie starter').status === 0

  console.log(`✓ Created ${target} in the "${style}" style${versioned ? ', with a git repository' : ''}.

  cd ${target}
  npm install
  npm run dev

Then open the folder in Claude Code and ask for a deck or a film, for example:
  "Make a 45-second film about our Q3 launch, in our brand colours."

The conventions are in AGENTS.md and the style catalog is in ${SKILL_DEST}/.`)
}

async function skill(target = '.') {
  const dir = resolve(target)
  if (!existsSync(join(dir, 'package.json'))) fail(`${dir} has no package.json. Run this inside a deck project.`)
  console.log(`✓ Skill installed at ${await installSkill(dir)}`)
}

// Make a style from a few brand choices and switch the project to it.
async function theme(id, o) {
  const themes = resolve('src', 'themes')
  if (!existsSync(join(themes, '_base.js'))) fail('Run this inside a Gertie project (the folder with src/themes).')
  if (!/^[a-z][a-z0-9-]*$/.test(id ?? '')) fail('Give the style a lowercase id: gertie theme acme --paper "#ffffff" --ink "#111827" --accent "#4f46e5"')
  const file = join(themes, `${id}.js`)
  // With no colours, report on a style that is already there: `gertie theme acme`.
  if (!o.paper && !o.ink && !o.accent) {
    if (!existsSync(file)) fail(`No style "${id}" in src/themes. To make it: gertie theme ${id} --paper "#ffffff" --ink "#111827" --accent "#4f46e5"`)
    return report(file, themes)
  }
  for (const key of ['paper', 'ink', 'accent', 'good', 'bad']) {
    const required = key === 'paper' || key === 'ink' || key === 'accent'
    if ((required || o[key]) && !/^#[0-9a-f]{6}$/i.test(o[key] ?? '')) fail(`--${key} needs a 6-digit hex colour, such as --${key} "#1a2b3c"`)
  }
  if (existsSync(file)) fail(`${file} already exists. Edit it and run \`gertie theme ${id}\` to see its contrast again, or choose another id.`)

  // A font may carry its weights, as Google Fonts writes them: "Space Grotesk:wght@500;700".
  const families = [o.display, o.body, o.mono].filter(Boolean)
  const fonts = o.fonts ?? (families.length
    ? `https://fonts.googleapis.com/css2?${[...new Set(families)].map((f) => `family=${f.trim().replace(/ +/g, '+')}`).join('&')}&display=swap`
    : null)
  const face = (name, fallback) => (name ? `"'${name.split(':')[0].trim()}', ${fallback}"` : null)
  const font = [
    ['display', face(o.display, 'system-ui, sans-serif')],
    ['body', face(o.body, 'system-ui, sans-serif')],
    ['mono', face(o.mono, 'ui-monospace, monospace')],
  ].filter(([, value]) => value).map(([key, value]) => `${key}: ${value}`)
  const name = id.replace(/(^|-)([a-z])/g, (_, dash, c) => (dash ? ' ' : '') + c.toUpperCase())

  const lines = [
    `// ${name} — a style of your own. Change these choices; every other token is derived from them.`,
    `// \`overrides\` replaces any derived group, such as { bg: { title: '#102030' } }.`,
    ...(fonts && !o.fonts && !families.some((f) => f.includes(':')) ? [`// The fonts link loads each family's regular weight only. Add the weights you use: family=Name:wght@400;700`] : []),
    `// font.mono sets kickers, labels, numbers and the level's cards and counters.`,
    '',
    `import { defineTheme } from './_base.js'`,
    '',
    'export const { meta, tokens, ease, dur, spring, weight } = defineTheme({',
    `  id: '${id}',`,
    `  name: '${name}',`,
    `  mood: '${(o.mood ?? 'our own brand').replace(/'/g, "\\'")}',`,
    `  fonts: ${fonts ? `'${fonts}'` : 'null'},`,
    `  paper: '${o.paper}',`,
    `  ink: '${o.ink}',`,
    `  accent: '${o.accent}',`,
    ...(o.good ? [`  good: '${o.good}',`] : []),
    ...(o.bad ? [`  bad: '${o.bad}',`] : []),
    ...(font.length ? [`  font: { ${font.join(', ')} },`] : []),
    `  radius: ${Number(o.radius ?? 8)},`,
    '})',
    '',
  ]
  await writeFile(file, lines.join('\n'))
  await writeFile(resolve('src', 'theme.js'), `// The active style. Point this at another file in ./themes to restyle the whole deck.\nexport * from './themes/${id}.js'\n`)

  console.log(`✓ Created src/themes/${id}.js and switched src/theme.js to it.\n`)
  await report(file, themes)
  console.log('\nRun `npm run shots` and look at the sheet before writing scenes.')
}

// Print how readable a style's text is on each background it is used on.
async function report(file, themes) {
  const { tokens: t } = await import(`${pathToFileURL(file).href}?${Date.now()}`)
  const { contrast } = await import(pathToFileURL(join(themes, '_base.js')).href)
  const hex = (c) => /^#[0-9a-f]{6}$/i.test(c)
  const checks = [
    ['text on the page', t.text.primary, t.bg.primary, 4.5],
    ['muted text on the page', t.text.muted, t.bg.primary, 4.5],
    ['accent text on the page', t.text.eyebrow, t.bg.primary, 3],
    ['text on a title card', t.text.onDark, t.bg.title, 4.5],
    ['text on a payoff card', t.text.onDark, t.bg.alt, 4.5],
    ['"before" numbers', t.data.beforeNum, t.bg.primary, 3],
    ['"after" numbers', t.data.afterNum, t.bg.primary, 3],
  ]
  console.log('Contrast')
  let failed = 0
  for (const [what, a, b, min] of checks) {
    if (!hex(a) || !hex(b)) { console.log(`  · ${what.padEnd(24)} not a plain hex colour, check by eye`); continue }
    const ratio = contrast(a, b)
    if (ratio < min) failed += 1
    console.log(`  ${ratio >= min ? '✓' : '✗'} ${what.padEnd(24)} ${ratio.toFixed(1)}:1  (needs ${min})`)
  }
  if (failed) console.log('\nTo fix a ✗ without changing a brand colour, replace the derived token in the file:\n  overrides: { bg: { alt: \'#…\' } }   or   { text: { muted: \'#…\' } }\nthen run this command again with only the id.')
}

const HELP = `gertie — presentations written as code, made with an AI agent

Usage
  gertie init <dir> [--style <id>]   create a new deck project
  gertie styles                      list the built-in styles
  gertie skill [dir]                 install or refresh the skill in a project

Inside a project
  gertie theme <id> --paper <hex> --ink <hex> --accent <hex>
               [--good <hex>] [--bad <hex>] [--radius <px>] [--mood <text>]
               [--display <font>] [--body <font>] [--mono <font>] [--fonts <css url>]
                                     make your own style and switch to it
  gertie theme <id>                  print a style's contrast report again
`

const args = process.argv.slice(2)
const flag = (name) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args.splice(i, 2)[1] : undefined
}

const style = flag('style')
const options = Object.fromEntries(
  ['paper', 'ink', 'accent', 'good', 'bad', 'radius', 'mood', 'display', 'body', 'mono', 'fonts'].map((name) => [name, flag(name)]),
)
const [command, target] = args

if (command === 'init') await init(target, style)
else if (command === 'styles') {
  const own = resolve('src', 'themes')
  for (const s of await listStyles(existsSync(join(own, '_base.js')) ? own : undefined)) console.log(`${s.id.padEnd(10)} ${s.mood}`)
} else if (command === 'theme') await theme(target, options)
else if (command === 'skill') await skill(target)
else if (command === '--version' || command === '-v') {
  console.log(JSON.parse(await readFile(join(ROOT, 'package.json'), 'utf8')).version)
} else console.log(HELP)
