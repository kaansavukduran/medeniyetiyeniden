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
