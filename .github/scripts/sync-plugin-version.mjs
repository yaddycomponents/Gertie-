// After `changeset version` bumps package.json, give the Claude plugin the same version,
// so npm, the plugin marketplace and the plugin directory always agree.
import { readFileSync, writeFileSync } from 'node:fs'

const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const file = 'plugin/.claude-plugin/plugin.json'
const text = readFileSync(file, 'utf8')
const next = text.replace(/"version":\s*"[^"]*"/, `"version": "${version}"`)
if (next === text && !text.includes(`"version": "${version}"`)) throw new Error(`no version field in ${file}`)
writeFileSync(file, next)
console.log(`plugin.json → ${version}`)
