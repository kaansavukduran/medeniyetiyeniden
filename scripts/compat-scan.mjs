// Android WebView 83 (Chrome 83) compatibility scan.
//   node scripts/compat-scan.mjs          the sources: src/**/*.css, src/**/*.ts, public/*.js
//   node scripts/compat-scan.mjs dist     the sources, then the built dist/ (run by `npm run build`)
// Fails on CSS and browser APIs that Chrome 83 does not have, and on any script in dist/ that is not
// ES2019 apart from dynamic import() and import.meta (Chrome 63 and 64). A CSS rule that keeps a newer
// feature on purpose, with a fallback, says so in a comment holding `compat-ok:` inside the rule.
import { readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { parse } from 'acorn'

const root = new URL('..', import.meta.url).pathname
const problems = []
const report = (file, line, text) => problems.push(relative(root, file) + ':' + line + ' · ' + text)

async function files(dir, test) {
  const found = []
  let entries = []
  try { entries = await readdir(dir, { withFileTypes: true }) } catch { return found }
  for (const entry of entries) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) found.push(...await files(path, test))
    else if (test(entry.name)) found.push(path)
  }
  return found.sort()
}
const lineAt = (text, index) => text.slice(0, index).split('\n').length

// CSS ---------------------------------------------------------------------------------------------
const cssFeatures = [
  [/(^|[;{\s])inset(-inline|-block)?\s*:/, 'inset shorthand (Chrome 87): write top, right, bottom and left'],
  [/(^|[;{\s])(margin|padding|border)-(inline|block)\s*:/, 'logical shorthand (Chrome 87)'],
  [/(^|[;{\s])(translate|rotate|scale)\s*:/, 'individual transform property (Chrome 104)'],
  [/(^|[;{\s])aspect-ratio\s*:/, 'aspect-ratio (Chrome 88) needs a fallback and a compat-ok note'],
  [/color-mix\(/, 'color-mix() (Chrome 111)'],
  [/(^|[;{\s])container(-type|-name)?\s*:/, 'container queries (Chrome 105)'],
]
const cssSelectors = [
  [/:has\(/, ':has() (Chrome 105)'],
  [/:is\(/, ':is() (Chrome 88)'],
  [/:where\(/, ':where() (Chrome 88)'],
  [/:not\([^)]*[\s,>+~][^)]*\)/, ':not() with a selector list (Chrome 88)'],
]

function scanCss(file, text, built = false) {
  // Comments become spaces of the same length, so positions still give line numbers; a rule's
  // `compat-ok:` note is looked up in the original text.
  const plain = text.replace(/\/\*[\s\S]*?\*\//g, match => match.replace(/[^\n]/g, ' '))
  const at = [/@container\b/, /@layer\b/, /@property\b/, /@scope\b/]
  for (const rule of at) {
    const match = rule.exec(plain)
    if (match) report(file, lineAt(plain, match.index), match[0] + ' (not in Chrome 83)')
  }
  // Each innermost block: its selector (or at-rule prelude) and its declarations.
  const block = /([^{}]*)\{([^{}]*)\}/g
  for (let match; (match = block.exec(plain));) {
    const selector = match[1].trim()
    const body = match[2]
    const line = lineAt(plain, match.index + match[1].length - match[1].trimStart().length)
    const allowed = /compat-ok:/.test(text.slice(match.index, block.lastIndex))
    if (selector.startsWith('@')) continue
    for (const [pattern, why] of cssSelectors) if (pattern.test(selector)) report(file, line, why + ' · ' + selector)
    // Chrome 83 has no :focus-visible and drops a whole selector list that holds one.
    const parts = selector.split(',').map(part => part.trim())
    if (parts.length > 1 && parts.some(part => part.includes(':focus-visible')) && parts.some(part => !part.includes(':focus-visible')))
      report(file, line, ':focus-visible beside other selectors: Chrome 83 drops the whole rule · ' + selector)
    const declarations = body.split(';').map(item => item.trim()).filter(Boolean)
    for (const [pattern, why] of cssFeatures) {
      if (!declarations.some(item => pattern.test(' ' + item))) continue
      // The minifier drops comments: a rule allowed in the source is allowed in dist.
      if ((allowed || built) && /aspect-ratio/.test(why)) continue
      report(file, line, why + ' · ' + selector)
    }
    const value = name => declarations.filter(item => item.split(':')[0].trim() === name).map(item => item.slice(item.indexOf(':') + 1).trim())
    // Flex boxes have no gap in Chrome 83 (84); grid boxes do (66).
    const display = value('display').join(' ')
    if ((value('gap').length || value('row-gap').length || value('column-gap').length) && !/grid/.test(display))
      report(file, line, 'gap outside a grid box (flex gap is Chrome 84): use margins · ' + selector)
    // dvh/svh/lvh only after the same property in vh.
    for (const item of declarations) {
      const name = item.split(':')[0].trim()
      if (!/\d(dvh|svh|lvh|dvw|svw|lvw)\b/.test(item)) continue
      const before = declarations.slice(0, declarations.indexOf(item)).some(other => other.split(':')[0].trim() === name && !/(dvh|svh|lvh|dvw|svw|lvw)\b/.test(other))
      if (!before) report(file, line, 'dynamic viewport unit without a vh fallback before it · ' + selector)
    }
    // mask-image is prefixed in Chrome 83.
    if (value('mask-image').length && !value('-webkit-mask-image').length) report(file, line, 'mask-image without -webkit-mask-image · ' + selector)
  }
}

// Sources -----------------------------------------------------------------------------------------
const apis = [
  [/[\w)\]]\.at\(/, '.at() (Chrome 92)'],
  [/\.replaceAll\(/, 'replaceAll (Chrome 85)'],
  [/\bstructuredClone\(/, 'structuredClone (Chrome 98)'],
  [/\bObject\.hasOwn\(/, 'Object.hasOwn (Chrome 93)'],
  [/\.findLast(Index)?\(/, 'findLast (Chrome 97)'],
  [/\.(toSorted|toReversed|toSpliced)\(/, 'change-array-by-copy (Chrome 110)'],
  [/\b(Object|Map)\.groupBy\(/, 'groupBy (Chrome 117)'],
  [/\bPromise\.any\(|\bAggregateError\b/, 'Promise.any (Chrome 85)'],
  [/\bWeakRef\b|\bFinalizationRegistry\b/, 'WeakRef (Chrome 84)'],
  [/\bcrypto\.randomUUID\(/, 'crypto.randomUUID (Chrome 92)'],
  [/\bAbortSignal\.(timeout|any)\(/, 'AbortSignal.timeout (Chrome 103)'],
  [/\.showPicker\(/, 'showPicker (Chrome 99)'],
  [/\bnew\s+Intl\.Segmenter\b/, 'Intl.Segmenter (Chrome 87)'],
]

function stripComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, match => match.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1')
}

function scanScript(file, text) {
  const code = stripComments(text)
  code.split('\n').forEach((line, i) => {
    for (const [pattern, why] of apis) if (pattern.test(line)) report(file, i + 1, why)
    // A module's top level: the module would not even load on an old WebView (Chrome 89).
    if (/^(?:export\s+)?(?:(?:const|let|var)\s+[^=]+=\s*)?await\s/.test(line)) report(file, i + 1, 'top-level await (Chrome 89)')
  })
  // Clipboard writes need a way on WebViews without navigator.clipboard.
  if (/navigator\.clipboard/.test(code) && !/execCommand\(\s*'copy'\s*\)/.test(code)) report(file, lineAt(code, code.indexOf('navigator.clipboard')), 'navigator.clipboard without an execCommand(\'copy\') or select fallback')
}

// dist --------------------------------------------------------------------------------------------
// ES2020 node types and operators allowed (dynamic import and import.meta) or not (the rest).
function scanBuilt(file, text) {
  let tree
  const module = !/\/sw\.js$/.test(file)
  try {
    // 2020 so dynamic import() and import.meta parse; class fields, `??=` and later syntax are errors here.
    tree = parse(text, { ecmaVersion: 2020, sourceType: module ? 'module' : 'script', locations: true })
  } catch (error) {
    report(file, error.loc?.line ?? 0, 'not ES2019 (plus import()): ' + error.message)
    return
  }
  const banned = new Set(['replaceAll', 'findLast', 'findLastIndex', 'hasOwn', 'toSorted', 'toReversed', 'toSpliced', 'groupBy', 'randomUUID'])
  const seen = new Set()
  const flag = (node, why) => {
    const key = why + node.loc.start.line
    if (seen.has(key)) return
    seen.add(key)
    report(file, node.loc.start.line, why)
  }
  const visit = node => {
    if (!node || typeof node.type !== 'string') return
    if (node.type === 'ChainExpression') flag(node, 'optional chaining ?. (ES2020) left in the build')
    else if (node.type === 'LogicalExpression' && node.operator === '??') flag(node, 'nullish ?? (ES2020) left in the build')
    else if (node.type === 'Literal' && typeof node.bigint === 'string') flag(node, 'BigInt literal (ES2020)')
    else if (node.type === 'MemberExpression' && !node.computed && node.property.type === 'Identifier' && banned.has(node.property.name)) flag(node, node.property.name + ' is not in Chrome 83')
    else if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && node.callee.name === 'structuredClone') flag(node, 'structuredClone is not in Chrome 83')
    for (const key in node) {
      if (key === 'loc') continue
      const value = node[key]
      if (Array.isArray(value)) value.forEach(visit)
      else if (value && typeof value === 'object' && typeof value.type === 'string') visit(value)
    }
  }
  visit(tree)
}

const scripts = [...await files(join(root, 'src'), name => /\.ts$/.test(name) && !name.endsWith('.d.ts')), ...await files(join(root, 'public'), name => name.endsWith('.js'))]
const sheets = await files(join(root, 'src'), name => name.endsWith('.css'))
for (const file of sheets) scanCss(file, await readFile(file, 'utf8'))
for (const file of scripts) scanScript(file, await readFile(file, 'utf8'))
scanCss(join(root, 'index.html'), (await readFile(join(root, 'index.html'), 'utf8')).replace(/^[\s\S]*?(?:<style>|$)/, '').replace(/<\/style>[\s\S]*$/, ''))
let built = 0
if (process.argv.includes('dist')) {
  const dist = join(root, 'dist')
  const output = await files(dist, name => /\.(js|css)$/.test(name))
  if (!output.length) report(dist, 0, 'no build output: run vite build first')
  for (const file of output) {
    const text = await readFile(file, 'utf8')
    if (file.endsWith('.css')) scanCss(file, text, true)
    else scanBuilt(file, text)
    built++
  }
}
if (problems.length) {
  console.error('Chrome 83 uyumluluk taraması · ' + problems.length + ' sorun:\n' + problems.join('\n'))
  process.exit(1)
}
console.log('Chrome 83 uyumluluk taraması temiz: ' + sheets.length + ' stil, ' + scripts.length + ' betik' + (built ? ', dist içinde ' + built + ' dosya (ES2019 + import())' : '') + '.')
