import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const list = (dir: string) => readdirSync(fileURLToPath(new URL(dir, root)), { recursive: true }).map(String)

test('the interactive book ships no painted plates, sprite sheets or 2D scene art', () => {
  // The studio logo and the comparison plates of the technical PDF and Markdown are the only images left.
  const art = list('public/art/').filter(name => /\.(png|webp|jpe?g|gif|svg)$/.test(name)).sort()
  assert.deepEqual(art.filter(name => !/^diagrams[\\/]levha-\d\.png$/.test(name)), ['fragaria-128.png'])
  for (const name of list('src/').filter(file => /\.(ts|css)$/.test(file))) {
    const source = readFileSync(fileURLToPath(new URL('src/' + name, root)), 'utf8')
    assert.doesNotMatch(source, /\.webp|art\/atlas|art\/diagrams/, name)
  }
})

test('every self-hosted typeface file is declared, precached offline and licensed', () => {
  const fonts = list('public/fonts/').filter(name => name.endsWith('.woff2')).sort()
  const tokens = readFileSync(fileURLToPath(new URL('src/tokens.css', root)), 'utf8')
  const worker = readFileSync(fileURLToPath(new URL('public/sw.js', root)), 'utf8')
  const declared = [...tokens.matchAll(/url\('\/fonts\/([^']+)'\)/g)].map(match => match[1]).sort()
  assert.deepEqual(declared, fonts)
  for (const name of fonts) assert.ok(worker.includes("'" + name.replace(/\.woff2$/, '') + "'"), name + ' is precached by the service worker')
  for (const licence of ['OFL-source-serif-4.txt', 'OFL-ibm-plex-sans-condensed.txt']) assert.ok(list('public/fonts/').includes(licence), licence)
  assert.match(readFileSync(fileURLToPath(new URL('CREDITS.md', root)), 'utf8'), /Source Serif 4[\s\S]*IBM Plex Sans Condensed/)
})

test('no markup carries a style attribute, which the packages\' Content-Security-Policy would drop', () => {
  const policy = JSON.parse(readFileSync(fileURLToPath(new URL('src-tauri/tauri.conf.json', root)), 'utf8')).app.security.csp as string
  assert.match(policy, /style-src 'self'(;|$)/)
  for (const name of list('src/').filter(file => file.endsWith('.ts'))) {
    const source = readFileSync(fileURLToPath(new URL('src/' + name, root)), 'utf8')
    assert.doesNotMatch(source, /style=["\\]|setAttribute\(\s*'style'/, name)
  }
  assert.doesNotMatch(readFileSync(fileURLToPath(new URL('index.html', root)), 'utf8'), /style=|<style/)
})
